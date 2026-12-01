variable "resource_group_name" {
  description = "Name of the Azure resource group for ITTechGenie Leave Portal"
  type        = string
  default     = "rg-itg-leave-portal-ci"
}

variable "location" {
  description = "Azure deployment region (Central India)"
  type        = string
  default     = "centralindia"
}

variable "vnet_name" {
  description = "Virtual network name for the leave portal"
  type        = string
  default     = "vnet-itg-leave-ci"
}

variable "vnet_address_space" {
  description = "Virtual network CIDR address spaces"
  type        = list(string)
  default     = ["10.20.0.0/16"]
}

variable "subnet_name" {
  description = "Subnet name for the application VM"
  type        = string
  default     = "snet-itg-leave-web"
}

variable "subnet_address_prefixes" {
  description = "Subnet CIDR address prefixes"
  type        = list(string)
  default     = ["10.20.1.0/24"]
}

variable "nsg_name" {
  description = "Network security group name for HTTP and SSH access"
  type        = string
  default     = "nsg-itg-leave-web"
}

variable "public_ip_name" {
  description = "Static public IP name for Nginx reverse proxy access"
  type        = string
  default     = "pip-itg-leave-web"
}

variable "nic_name" {
  description = "Network interface name for the Linux VM"
  type        = string
  default     = "nic-itg-leave-web"
}

variable "vm_name" {
  description = "Azure Linux VM name hosting Apache and Nginx"
  type        = string
  default     = "vm-itg-leave-portal"
}

variable "vm_size" {
  description = "Azure VM SKU size"
  type        = string
  default     = "Standard_B2s"
}

variable "admin_username" {
  description = "Administrative Linux username for SSH and CI/CD deployment"
  type        = string
  default     = "azureuser"
}

variable "admin_ip_cidr" {
  description = "Administrator public IPv4 CIDR for SSH access (use * or your current /32 IP)"
  type        = string
  default     = "*"
}

variable "ssh_public_key_path" {
  description = "Path to the local SSH public key file"
  type        = string
  default     = "~/.ssh/id_rsa.pub"
}

variable "tags" {
  description = "Resource tags for ITTechGenie case study tracking"
  type        = map(string)
  default = {
    project     = "ITTechGenie-Leave-Portal"
    case_study  = "ITG-DEVOPS-002"
    environment = "dev-staging"
    managed_by  = "terraform"
  }
}