

module "cloudpilot_file" {
  source = "./modules/local-file"

  project_name    = var.project_name
  project_message = var.project_message
  environment     = terraform.workspace
}

resource "aws_instance" "cloudpilot_ec2" {
  ami           = "ami-0956c0e8f810294ef"
  instance_type = "t3.micro"

  vpc_security_group_ids = [
    aws_security_group.cloudpilot_sg.id
  ]

  tags = {
    Name        = "CloudPilot-Server"
    Environment = "Development"
    Project     = "CloudPilot"
  }
}
