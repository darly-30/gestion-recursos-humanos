# Employee CRUD API - Quick Reference Guide

## Base URL
```
http://localhost:3000/employees
```

## Employee Data Structure

### Required Fields for Creating Employee:
```json
{
  "name": "Full Name",
  "departamento": "Department Name", 
  "personPhone": "Phone Number",
  "email": "email@company.com"
}
```

---

## 📋 CRUD Operations

### 1. CREATE Employee
**POST** `/employees`

**Request Body:**
```json
{
  "name": "Juan Carlos Pérez",
  "departamento": "Desarrollo de Software",
  "personPhone": "+1-555-0123",
  "email": "juan.perez@company.com"
}
```

**Response:**
```json
{
  "message": "Employee created successfully",
  "statusCode": 201,
  "data": {
    "businessEntityID": 291,
    "name": "Juan Carlos Pérez",
    "departamento": "Desarrollo de Software",
    "personPhone": "+1-555-0123",
    "email": "juan.perez@company.com",
    "isActive": true,
    "modifiedDate": "2025-09-24T15:30:00.000Z"
  }
}
```

---

### 2. LIST Employees (Read All)
**GET** `/employees`

**Optional Parameters:**
- `page=1` (default: 1)
- `limit=10` (default: 10)
- `includeInactive=false` (default: false - shows only active employees)

**Examples:**
```
GET /employees                           # First 10 active employees
GET /employees?page=2&limit=5           # Page 2, 5 employees per page
GET /employees?includeInactive=true     # Include inactive employees
```

**Response:**
```json
{
  "message": "Employees retrieved successfully",
  "statusCode": 200,
  "data": [
    {
      "businessEntityID": 1,
      "name": "Ken Sánchez",
      "departamento": "Executive",
      "personPhone": "697-555-0142",
      "email": "ken0@adventure-works.com",
      "isActive": true,
      "modifiedDate": "2023-05-30T00:00:00.000Z"
    }
  ],
  "pagination": {
    "total": 290,
    "page": 1,
    "limit": 10,
    "totalPages": 29
  }
}
```

---

### 3. GET Single Employee (Read One)
**GET** `/employees/{id}`

**Example:**
```
GET /employees/1
```

**Response:**
```json
{
  "message": "Employee found successfully",
  "statusCode": 200,
  "data": {
    "businessEntityID": 1,
    "name": "Ken Sánchez",
    "departamento": "Executive",
    "personPhone": "697-555-0142",
    "email": "ken0@adventure-works.com",
    "isActive": true,
    "modifiedDate": "2023-05-30T00:00:00.000Z"
  }
}
```

---

### 4. UPDATE Employee
**PATCH** `/employees/{id}`

**Request Body (partial update - only include fields to change):**
```json
{
  "name": "Juan Carlos Pérez González",
  "departamento": "Desarrollo y Tecnología",
  "personPhone": "+1-555-0124"
}
```

**Response:**
```json
{
  "message": "Employee updated successfully",
  "statusCode": 200,
  "data": {
    "businessEntityID": 291,
    "name": "Juan Carlos Pérez González",
    "departamento": "Desarrollo y Tecnología",
    "personPhone": "+1-555-0124",
    "email": "juan.perez@company.com",
    "isActive": true,
    "modifiedDate": "2025-09-24T15:45:00.000Z"
  }
}
```

---

### 5. DELETE Employee (Soft Delete)
**DELETE** `/employees/{id}`

**Example:**
```
DELETE /employees/291
```

**Response:**
```json
{
  "message": "Employee with ID 291 has been deactivated successfully",
  "statusCode": 200
}
```

**Note:** This is a "soft delete" - the employee is marked as inactive but data is preserved.

---

## 🔍 Additional Operations

### Search Employees
**GET** `/employees/search?q={search_term}`

**Parameters:**
- `q` - Search term (searches in name, department, phone, email)
- `page=1` (optional)
- `limit=10` (optional)
- `includeInactive=false` (optional)

**Examples:**
```
GET /employees/search?q=Juan
GET /employees/search?q=Desarrollo&page=1&limit=5
```

### Get Employee by National ID
**GET** `/employees/national-id/{nationalId}`

**Example:**
```
GET /employees/national-id/123456789
```

### Reactivate Employee
**PATCH** `/employees/{id}/reactivate`

**Example:**
```
PATCH /employees/291/reactivate
```

**Response:**
```json
{
  "message": "Employee with ID 291 has been reactivated successfully",
  "statusCode": 200
}
```

---

## 🧪 Testing Examples (PowerShell)

### Create Employee:
```powershell
$body = @{
  name = "María Elena González"
  departamento = "Recursos Humanos"
  personPhone = "+1-555-0198"
  email = "maria.gonzalez@company.com"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:3000/employees" -Method POST -Body $body -ContentType "application/json"
```

### Get All Employees:
```powershell
Invoke-WebRequest -Uri "http://localhost:3000/employees" -Method GET
```

### Update Employee:
```powershell
$updateBody = @{
  departamento = "Gestión de Talento"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:3000/employees/291" -Method PATCH -Body $updateBody -ContentType "application/json"
```

### Delete Employee:
```powershell
Invoke-WebRequest -Uri "http://localhost:3000/employees/291" -Method DELETE
```

---

## ⚠️ Important Notes

1. **Employee ID**: Use `businessEntityID` for all operations
2. **Soft Delete**: DELETE doesn't permanently remove data, just deactivates
3. **Active Filter**: By default, only active employees are shown
4. **Required Fields**: All 4 fields (name, departamento, personPhone, email) are required for creation
5. **Partial Updates**: PATCH allows updating any combination of fields

---

## 🚀 Quick Start

1. **Start the server**: `npm run start:dev`
2. **Server runs on**: `http://localhost:3000`
3. **Create your first employee**: POST to `/employees` with the 4 required fields
4. **List all employees**: GET `/employees`
5. **Update as needed**: PATCH `/employees/{id}` with fields to change
6. **Deactivate when done**: DELETE `/employees/{id}`

That's it! The API is simple and straightforward to use. 🎉