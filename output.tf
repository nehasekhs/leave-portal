output "resource_group_name" {
  description = "Resource Group Name"
  value       = data.azurerm_resource_group.rg.name
}

output "vm_name" {
  description = "Virtual Machine Name"
  value       = azurerm_linux_virtual_machine.vm.name
}

output "public_ip_address" {
  description = "VM Public IP Address"
  value       = azurerm_public_ip.pip.ip_address
}

output "private_ip_address" {
  description = "VM Private IP Address"
  value       = azurerm_network_interface.nic.private_ip_address
}

output "website_url" {
  description = "URL to access the application"
  value       = "http://${azurerm_public_ip.pip.ip_address}"
}

output "ssh_command" {
  description = "Command to connect to the VM"
  value       = "ssh ${var.admin_username}@${azurerm_public_ip.pip.ip_address}"
}