using Microsoft.Data.SqlClient;
using System;

namespace TelemetryAPI.Tests;

public class DatabaseConnectionTest
{
    public static void TestConnection()
    {
        string connectionString = "Server=(localdb)\\mssqllocaldb;Database=TelemetryDB;Trusted_Connection=true;TrustServerCertificate=true";

        try
        {
            using var connection = new SqlConnection(connectionString);
            connection.Open();
            Console.WriteLine("✓ Database connection successful!");

            // Check if tables exist
            using var command = connection.CreateCommand();
            command.CommandText = @"
                SELECT TABLE_NAME 
                FROM INFORMATION_SCHEMA.TABLES 
                WHERE TABLE_TYPE = 'BASE TABLE'
                ORDER BY TABLE_NAME";

            using var reader = command.ExecuteReader();
            Console.WriteLine("\nExisting tables:");
            while (reader.Read())
            {
                Console.WriteLine($"  - {reader.GetString(0)}");
            }
        }
        catch (Exception ex)
        {
            Console.WriteLine($"✗ Database connection failed: {ex.Message}");
        }
    }
}
