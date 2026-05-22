using System.ComponentModel.DataAnnotations;

namespace TelemetryAPI.Models;

public class User : BaseUser
{
    [Required]
    [StringLength(100)]
    public string Email { get; set; } = string.Empty;

    public bool IsActive { get; set; } = true;

    // Navigation property - user's vehicles (max 3)
    public ICollection<Vehicle>? Vehicles { get; set; }
}
