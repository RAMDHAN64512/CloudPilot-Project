import os
import boto3
from pathlib import PurePath
from fastapi import APIRouter, HTTPException, UploadFile, File
from fastapi.responses import StreamingResponse
from urllib.parse import quote

router = APIRouter(
    prefix="/aws",
    tags=["AWS Integration"]
)

@router.get("/ec2")
def get_ec2_instances():
    try:
        ec2 = boto3.client("ec2", region_name="ap-southeast-2")

        response = ec2.describe_instances()

        instances = []

        for reservation in response["Reservations"]:
            for instance in reservation["Instances"]:
                instances.append({
                    "instance_id": instance["InstanceId"],
                    "state": instance["State"]["Name"],
                    "instance_type": instance["InstanceType"],
                    "public_ip": instance.get("PublicIpAddress"),
                    "availability_zone": instance["Placement"]["AvailabilityZone"]
                })

        return {
            "status": "success",
            "total_instances": len(instances),
            "instances": instances
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"AWS EC2 error: {str(e)}"
        )

@router.get("/s3")
def get_s3_buckets():
    try:
        s3 = boto3.client(
            "s3",
            region_name="ap-southeast-2"
        )

        response = s3.list_buckets()

        buckets = []

        for bucket in response["Buckets"]:
            buckets.append({
                "bucket_name": bucket["Name"],
                "creation_date": bucket["CreationDate"].isoformat()
            })

        return {
            "status": "success",
            "total_buckets": len(buckets),
            "buckets": buckets
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"AWS S3 error: {str(e)}"
        )
# @router.post("/s3/upload")
# async def upload_file_to_s3(file: UploadFile = File(...)):
#     try:
#         s3 = boto3.client(
#             "s3",
#             region_name="ap-southeast-2"
#         )

#         bucket_name = os.getenv(
#             "AWS_S3_BUCKET",
#             "cloudwala-bucket"
#         )

#         file_name = PurePath(file.filename).name

#         s3.upload_fileobj(
#             file.file,
#             bucket_name,
#             file_name,
#             ExtraArgs={
#                 "ContentType": file.content_type or "application/octet-stream"
#             }
#         )

#         return {
#             "status": "success",
#             "message": "File uploaded successfully",
#             "bucket": bucket_name,
#             "file_name": file_name
#         }

#     except Exception as e:
#         raise HTTPException(
#             status_code=500,
#             detail=f"S3 upload error: {str(e)}"
#         )

#     finally:
#         await file.close()
  
@router.post("/s3/upload")
async def upload_file_to_s3(file: UploadFile = File(...)):
    MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB

    ALLOWED_TYPES = {
        ".txt": "text/plain",
        ".pdf": "application/pdf",
        ".png": "image/png",
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".csv": "text/csv"
    }

    try:
        file_name = os.path.basename(
            file.filename.replace("\\", "/")
        )

        extension = os.path.splitext(file_name)[1].lower()

        if not file_name or extension not in ALLOWED_TYPES:
            raise HTTPException(
                status_code=400,
                detail="Unsupported file type"
            )

        if file.content_type != ALLOWED_TYPES[extension]:
            raise HTTPException(
                status_code=400,
                detail="File content type does not match file extension"
            )

        file.file.seek(0, 2)
        file_size = file.file.tell()
        file.file.seek(0)

        if file_size > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=413,
                detail="File size exceeds 10 MB limit"
            )

        s3 = boto3.client(
            "s3",
            region_name="ap-southeast-2"
        )

        bucket_name = os.getenv(
            "AWS_S3_BUCKET",
            "cloudwala-bucket"
        )

        s3.upload_fileobj(
            file.file,
            bucket_name,
            file_name,
            ExtraArgs={
                "ContentType": file.content_type
            }
        )

        return {
            "status": "success",
            "message": "File uploaded successfully",
            "bucket": bucket_name,
            "file_name": file_name,
            "size_bytes": file_size
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"S3 upload error: {str(e)}"
        )

    finally:
        await file.close()
         
@router.get("/s3/download/{file_name}")
def download_file_from_s3(file_name: str):
    try:
        s3 = boto3.client(
            "s3",
            region_name="ap-southeast-2"
        )

        bucket_name = os.getenv(
            "AWS_S3_BUCKET",
            "cloudwala-bucket"
        )

        file_name = PurePath(file_name).name

        response = s3.get_object(
            Bucket=bucket_name,
            Key=file_name
        )

        body = response["Body"]

        def file_iterator():
            try:
                for chunk in body.iter_chunks(chunk_size=1024 * 1024):
                    if chunk:
                        yield chunk
            finally:
                body.close()

        return StreamingResponse(
            file_iterator(),
            media_type=response.get(
                "ContentType",
                "application/octet-stream"
            ),
            headers={
                "Content-Disposition":
                    f"attachment; filename*=UTF-8''{quote(file_name)}"
            }
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"S3 download error: {str(e)}"
        )

@router.get("/s3/files")
def list_s3_files():
    try:
        s3 = boto3.client(
            "s3",
            region_name="ap-southeast-2"
        )

        bucket_name = os.getenv(
            "AWS_S3_BUCKET",
            "cloudwala-bucket"
        )

        response = s3.list_objects_v2(
            Bucket=bucket_name
        )

        files = []

        for obj in response.get("Contents", []):
            files.append({
                "file_name": obj["Key"],
                "size_bytes": obj["Size"],
                "last_modified": obj["LastModified"].isoformat()
            })

        return {
            "status": "success",
            "bucket": bucket_name,
            "total_files": len(files),
            "files": files
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"S3 listing error: {str(e)}"
        )

@router.delete("/s3/files/{file_name}")
def delete_s3_file(file_name: str):
    try:
        s3 = boto3.client(
            "s3",
            region_name="ap-southeast-2"
        )

        bucket_name = os.getenv(
            "AWS_S3_BUCKET",
            "cloudwala-bucket"
        )

        file_name = PurePath(file_name).name

        s3.delete_object(
            Bucket=bucket_name,
            Key=file_name
        )

        return {
            "status": "success",
            "message": "File deleted successfully",
            "bucket": bucket_name,
            "file_name": file_name
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"S3 delete error: {str(e)}"
        )

@router.get("/s3/files/{file_name}/metadata")
def get_s3_file_metadata(file_name: str):
    try:
        s3 = boto3.client(
            "s3",
            region_name="ap-southeast-2"
        )

        bucket_name = os.getenv(
            "AWS_S3_BUCKET",
            "cloudwala-bucket"
        )

        file_name = PurePath(file_name).name

        response = s3.head_object(
            Bucket=bucket_name,
            Key=file_name
        )

        return {
            "status": "success",
            "bucket": bucket_name,
            "file_name": file_name,
            "size_bytes": response["ContentLength"],
            "content_type": response.get("ContentType"),
            "last_modified": response["LastModified"].isoformat(),
            "etag": response.get("ETag")
        }

    except Exception as e:
        error_code = getattr(e, "response", {}).get(
            "Error", {}
        ).get("Code")

        if error_code in ["404", "NoSuchKey", "NotFound"]:
            raise HTTPException(
                status_code=404,
                detail="File not found in S3 bucket"
            )

        raise HTTPException(
            status_code=500,
            detail=f"S3 metadata error: {str(e)}"
        )
