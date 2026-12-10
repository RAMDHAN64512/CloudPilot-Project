
resource "local_file" "this" {
  filename = "${path.module}/cloudpilot-info.txt"

  content = "${var.project_name}: ${var.project_message}"
}
