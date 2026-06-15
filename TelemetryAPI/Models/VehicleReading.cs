namespace TelemetryAPI.Models
{
    public class VehicleReading
    {
        public int Id { get; set; }
        public int VehicleId { get; set; }
        public DateTime Timestamp { get; set; }
        public double? Speed { get; set; }
        public double? EngineTemp { get; set; }
        public double? Latitude { get; set; }
        public double? Longitude { get; set; }
        public double? FuelLevel { get; set; }  
        public double? RPM { get; set; }        
        public double? Distance { get; set; }   

        // Navigation property
        public Vehicle? Vehicle { get; set; }
    }
}
