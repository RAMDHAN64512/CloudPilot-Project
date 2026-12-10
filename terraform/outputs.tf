
output "project_name" {
  value = var.project_name
}

output "created_file_path" {
  value = local_file.cloudpilot.filename
}
