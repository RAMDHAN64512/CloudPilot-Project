
output "project_name" {
  value = var.project_name
}

output "created_file_path" {
  value = module.cloudpilot_file.file_path
}

output "created_file_id" {
  value = module.cloudpilot_file.file_id
}
output "environment" {
  value = terraform.workspace
}
