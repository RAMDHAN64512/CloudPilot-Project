
variable "project_name" {
  description = "Name of the project"
  type        = string
  default     = "CloudPilot"
}

variable "project_message" {
  description = "Infrastructure information"
  type        = string
  default     = "CloudPilot Infrastructure managed by Terraform!"
}
