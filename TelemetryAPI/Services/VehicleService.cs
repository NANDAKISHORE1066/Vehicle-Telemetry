using TelemetryAPI.Models;

namespace TelemetryAPI.Services
{
    public class VehicleService
    {
        public object ComputeSummary(List<VehicleReading> readings)
        {
            return new
            {
                MaxSpeed = readings.Max(r => r.Speed),
                AvgTemp = readings.Average(r => r.EngineTemp)
            };
        }
    }

}
