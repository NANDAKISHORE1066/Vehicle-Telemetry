using System.ComponentModel.DataAnnotations;

namespace TelemetryAPI.Models.DTOs
{
    public class VehicleCreateDto
    {
        [Required]
        [StringLength(100)]
        public string? Name { get; set; }

        [Required]
        [StringLength(100)]
        public string? Model { get; set; }
    }

    public class VehicleUpdateDto
    {
        [Required]
        [StringLength(100)]
        public string? Name { get; set; }

        [Required]
        [StringLength(100)]
        public string? Model { get; set; }
    }

    public class VehicleResponseDto
    {
        public int Id { get; set; }
        public string? Name { get; set; }
        public string? Model { get; set; }
    }
}
