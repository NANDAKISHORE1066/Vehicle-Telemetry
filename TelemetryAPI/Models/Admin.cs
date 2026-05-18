using System.ComponentModel.DataAnnotations;

namespace TelemetryAPI.Models;

public class Admin : BaseUser
{
    [Required]
    [StringLength(100)]
    public string Department { get; set; } = string.Empty;

    public string Permissions { get; set; } = "FullAccess";
}
