
terraform {
  required_providers {
    local = {
      source  = "hashicorp/local"
      version = "~> 2.5"
    }
  }
}

provider "local" {}


resource "local_file" "cloudpilot" {
  filename = "${path.module}/cloudpilot-info.txt"
  content  = "${var.project_name}: ${var.project_message}"
}
