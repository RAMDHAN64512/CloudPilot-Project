resource "local_file" "this" {
  filename = "${path.module}/${var.environment}-cloudpilot-info.txt"

  content = "${var.project_name} - ${var.environment}: ${var.project_message}"
}
