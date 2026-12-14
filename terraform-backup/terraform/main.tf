

module "cloudpilot_file" {
  source = "./modules/local-file"

  project_name    = var.project_name
  project_message = var.project_message
  environment     = terraform.workspace
}