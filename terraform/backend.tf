terraform {
  backend "s3" {
    bucket       = "cloudwala-bucket"
    key          = "cloudpilot/terraform.tfstate"
    region       = "ap-southeast-2"
    encrypt      = true
    use_lockfile = true
  }
}
