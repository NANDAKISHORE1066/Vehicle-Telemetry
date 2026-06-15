# Vehicle Storage in TelemetryDB - Verification Report

## ✅ Database Schema Confirmation

### Vehicles Table Structure
The `Vehicles` table in the TelemetryDB database stores **ALL** vehicles regardless of who registered them (Users or Admins).

**Table:** `Vehicles`
**Location:** `Server=LTIN683048\SQLEXPRESS`, Database: `TelemetryDB`

### Column Schema:
| Column Name | Data Type | Nullable | Description |
|-------------|-----------|----------|-------------|
| Id | int | NO | Primary Key (Auto-increment) |
| Name | nvarchar | NO | Vehicle Name |
| Model | nvarchar | YES | Vehicle Model |
| Type | nvarchar | NO | Vehicle Type (Car, Truck, Bike, Bus, Van) |
| CreatedAt | datetime2 | NO | Registration timestamp |
| UserId | int | YES | **NULL = Admin vehicle, Number = User vehicle** |
| IsApproved | bit | NO | **true = Approved, false = Pending approval** |

---

## 🔐 Vehicle Registration Rules

### Admin-Registered Vehicles:
- **UserId:** `NULL` (no user ownership)
- **IsApproved:** `true` (automatically approved)
- **Limit:** Unlimited
- **Access:** All users can view and use these vehicles

### User-Registered Vehicles:
- **UserId:** Set to the registering user's ID
- **IsApproved:** `false` (requires admin approval)
- **Limit:** Maximum 3 vehicles per user
- **Access:** Owner can view their own vehicles

---

## 📊 Current Database Status

### Vehicles Currently in Database:
```
Id | Name      | Model         | Type  | UserId | IsApproved | Owner Type
---|-----------|---------------|-------|--------|------------|-------------
1  | Bike-001  | Honda CBR     | Bike  | NULL   | 1          | Admin Vehicle
2  | Car-001   | Tesla Model 3 | Car   | NULL   | 1          | Admin Vehicle
3  | Truck-001 | Ford F-150    | Truck | NULL   | 1          | Admin Vehicle
4  | Bus-001   | Volvo 9700    | Bus   | NULL   | 1          | Admin Vehicle
5  | Van-001   | Ford Transit  | Van   | NULL   | 1          | Admin Vehicle
```

**Total Vehicles:** 5 (all admin-registered)

---

## 🔌 API Endpoints

### 1. Register a Vehicle (POST /api/vehicles)

#### For Admin:
```http
POST /api/vehicles?role=Admin
Content-Type: application/json

{
  "name": "Admin-Vehicle-001",
  "model": "BMW X5",
  "type": "Car"
}
```
**Result:** Vehicle created with UserId=NULL, IsApproved=true

#### For User:
```http
POST /api/vehicles?userId=1&role=User
Content-Type: application/json

{
  "name": "User-Vehicle-001",
  "model": "Honda Civic",
  "type": "Car"
}
```
**Result:** Vehicle created with UserId=1, IsApproved=false (pending approval)

### 2. Get All Vehicles (GET /api/vehicles)
```http
GET /api/vehicles
```
Returns all vehicles from the Vehicles table

### 3. Get Vehicle by ID (GET /api/vehicles/{id})
```http
GET /api/vehicles/1
```
Returns specific vehicle details

### 4. Approve User Vehicle (Admin only)
```http
PUT /api/vehicles/{id}?role=Admin
Content-Type: application/json

{
  "id": 6,
  "name": "User-Vehicle-001",
  "model": "Honda Civic",
  "type": "Car",
  "isApproved": true,
  "userId": 1
}
```

---

## 🧪 Verification SQL Queries

### Query 1: View All Vehicles with Ownership
```sql
SELECT 
    v.Id, 
    v.Name, 
    v.Model, 
    v.Type, 
    v.UserId, 
    v.IsApproved,
    CASE 
        WHEN v.UserId IS NULL THEN 'Admin Vehicle' 
        ELSE CONCAT('User Vehicle (', u.Username, ')') 
    END AS OwnerType
FROM Vehicles v
LEFT JOIN Users u ON v.UserId = u.Id
ORDER BY v.Id;
```

### Query 2: Count Vehicles by Type
```sql
SELECT 
    CASE 
        WHEN UserId IS NULL THEN 'Admin' 
        ELSE 'User' 
    END AS VehicleOwnership,
    COUNT(*) AS Count
FROM Vehicles
GROUP BY 
    CASE 
        WHEN UserId IS NULL THEN 'Admin' 
        ELSE 'User' 
    END;
```

### Query 3: Get Pending Approval Vehicles
```sql
SELECT 
    v.Id, 
    v.Name, 
    v.Model, 
    u.Username AS Owner
FROM Vehicles v
INNER JOIN Users u ON v.UserId = u.Id
WHERE v.IsApproved = 0
ORDER BY v.CreatedAt;
```

---

## ✅ Confirmation Summary

1. **Single Table Storage:** ✅ All vehicles (admin and user-registered) are stored in the `Vehicles` table
2. **Ownership Tracking:** ✅ UserId column properly tracks vehicle ownership
3. **Approval System:** ✅ IsApproved flag manages approval workflow
4. **API Implementation:** ✅ VehiclesController handles both admin and user vehicle creation
5. **Database Server:** ✅ Connected to SQL Server Express (LTIN683048\SQLEXPRESS)
6. **Migrations Applied:** ✅ All 9 migrations including vehicle approval system

---

## 🎯 Test Scenario

### To test user vehicle registration:

1. **Register a user** (if not already done):
```http
POST /api/auth/register
{
  "username": "testuser",
  "email": "test@example.com",
  "password": "Test123!",
  "role": "User"
}
```

2. **Login to get userId**:
```http
POST /api/auth/login
{
  "username": "testuser",
  "password": "Test123!"
}
```

3. **Register a vehicle as that user**:
```http
POST /api/vehicles?userId={userId}&role=User
{
  "name": "My-Car",
  "model": "Toyota Camry",
  "type": "Car"
}
```

4. **Verify in database**:
```sql
SELECT * FROM Vehicles WHERE UserId IS NOT NULL;
```

---

## 📝 Notes

- All vehicles are in the **same Vehicles table** in TelemetryDB
- The `UserId` column distinguishes between admin vehicles (NULL) and user vehicles (user ID)
- The `IsApproved` column manages the approval workflow
- Admin vehicles are automatically approved
- User vehicles require admin approval before they become active
- Users can register up to 3 vehicles
- Admins have unlimited vehicle registration

---

**Report Generated:** 2026-05-24  
**Application:** TelemetryAPI  
**Database:** TelemetryDB on SQL Server Express
