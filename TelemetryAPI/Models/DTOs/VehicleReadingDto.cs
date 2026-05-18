using System.ComponentModel.DataAnnotations;

namespace TelemetryAPI.Models.DTOs
{
    public class VehicleReadingCreateDto
    {
        [Required]
        public int VehicleId { get; set; }

        [Required]
        public DateTime Timestamp { get; set; }

        [Range(0, 500)]
        public double? Speed { get; set; }

        [Range(-50, 200)]
        public double? EngineTemp { get; set; }

        [Range(-90, 90)]
        public double? Latitude { get; set; }

        [Range(-180, 180)]
        public double? Longitude { get; set; }
    }

    public class VehicleReadingUpdateDto
    {
        [Required]
        public int VehicleId { get; set; }

        [Required]
        public DateTime Timestamp { get; set; }

        [Range(0, 500)]
        public double? Speed { get; set; }

        [Range(-50, 200)]
        public double? EngineTemp { get; set; }

        [Range(-90, 90)]
        public double? Latitude { get; set; }

        [Range(-180, 180)]
        public double? Longitude { get; set; }
    }

    public class VehicleReadingResponseDto
    {
        public int Id { get; set; }
        public int VehicleId { get; set; }
        public DateTime Timestamp { get; set; }
        public double? Speed { get; set; }
        public double? EngineTemp { get; set; }
        public double? Latitude { get; set; }
        public double? Longitude { get; set; }
        public VehicleDto? Vehicle { get; set; }
    }

    public class VehicleDto
    {
        public int Id { get; set; }
        public string? Name { get; set; }
        public string? Model { get; set; }
    }
}
