using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TelemetryAPI.Models
{
    public class Vehicle
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        public string? Name { get; set; }
        public string? Model { get; set; }

        [Required]
        public string Type { get; set; } = "Car"; // Bike, Car, Truck, Bus, Van

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Approval status - requires admin approval before monitoring
        public bool IsApproved { get; set; } = false;

        // Owner relationship - null means admin/system vehicle
        public int? UserId { get; set; }

        [ForeignKey("UserId")]
        public User? Owner { get; set; }

        // Navigation property
        public ICollection<VehicleReading>? VehicleReadings { get; set; }
    }
}
