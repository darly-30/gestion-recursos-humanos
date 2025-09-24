# Simplified Employee Management API

## Overview
This is a simplified CRUD API for managing employees with essential fields only: **name**, **departamento**, **personPhone**, and **email**. The API connects to AdventureWorks2022 database and provides a clean, user-friendly interface.

## Database Connection
- **Host**: localhost:1433
- **Database**: AdventureWorks2022
- **Username**: sa
- **Password**: TuPasswordSeguro123!

## Simplified Employee Fields

### Required Fields for Creating Employee:
```json
{
  "name": "string",           // Full name (e.g., "Juan Carlos Pérez")
  "departamento": "string",   // Work department (e.g., "Desarrollo de Software")
  "personPhone": "string",    // Phone number (e.g., "+1-555-0123")
  "email": "string"           // Email address (e.g., "juan.perez@company.com")
}
```

### Response Format:
```json
{
  "businessEntityID": 12345,
  "name": "Juan Carlos Pérez",
  "departamento": "Desarrollo de Software",
  "personPhone": "+1-555-0123",
  "email": "juan.perez@company.com",
  "modifiedDate": "2025-09-24T14:30:00.000Z",
  "nationalIDNumber": "123456789",
  "loginID": "adventure-works\\juan.perez1234",
  "jobTitle": "Desarrollo de Software",
  "departmentDetails": {
    "departmentID": 5,
    "departmentName": "Desarrollo de Software",
    "groupName": "Custom Group",
    "shiftName": "Day",
    "startDate": "2025-09-24T14:30:00.000Z",
    "endDate": null
  }
}
```

## API Endpoints

### Base URL: `http://localhost:3000/employees`

### 1. Create Employee
- **Method**: `POST`
- **URL**: `/employees`
- **Body**:
```json
{
  "name": "María Elena González",
  "departamento": "Recursos Humanos",
  "personPhone": "+1-555-0198",
  "email": "maria.gonzalez@company.com"
}
```

### 2. Get All Employees (with pagination)
- **Method**: `GET`
- **URL**: `/employees?page=1&limit=10`
- **Response**:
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

### 3. Get Employee by ID
- **Method**: `GET`
- **URL**: `/employees/{businessEntityID}`

### 4. Get Employee by National ID
- **Method**: `GET`
- **URL**: `/employees/national-id/{nationalIDNumber}`

### 5. Search Employees
- **Method**: `GET`
- **URL**: `/employees/search?q=search_term&page=1&limit=10`
- **Searches in**: name, department, phone, email, job title

### 6. Update Employee
- **Method**: `PATCH`
- **URL**: `/employees/{businessEntityID}`
- **Body** (any subset of fields):
```json
{
  "name": "María Elena González Pérez",
  "departamento": "Gestión de Talento",
  "personPhone": "+1-555-0199",
  "email": "maria.gonzalez.perez@company.com"
}
```

### 7. Delete Employee
- **Method**: `DELETE`
- **URL**: `/employees/{businessEntityID}`

## Testing Examples

### PowerShell Examples

#### 1. Create a new employee:
```powershell
$body = @{
  name = "Carlos Alberto Mendoza"
  departamento = "Tecnología"
  personPhone = "+1-555-0156"
  email = "carlos.mendoza@company.com"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:3000/employees" -Method POST -Body $body -ContentType "application/json"
```

#### 2. Get all employees:
```powershell
Invoke-WebRequest -Uri "http://localhost:3000/employees" -Method GET
```

#### 3. Search employees:
```powershell
Invoke-WebRequest -Uri "http://localhost:3000/employees/search?q=Carlos" -Method GET
```

#### 4. Update employee:
```powershell
$updateBody = @{
  departamento = "Desarrollo y Tecnología"
  personPhone = "+1-555-0157"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:3000/employees/291" -Method PATCH -Body $updateBody -ContentType "application/json"
```

### curl Examples (if available)

#### 1. Create employee:
```bash
curl -X POST http://localhost:3000/employees \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Ana Patricia Ruiz",
    "departamento": "Marketing",
    "personPhone": "+1-555-0167",
    "email": "ana.ruiz@company.com"
  }'
```

#### 2. Get all employees:
```bash
curl -X GET http://localhost:3000/employees
```

#### 3. Search employees:
```bash
curl -X GET "http://localhost:3000/employees/search?q=Ana"
```

## Features

### ✅ Simplified Data Model
- Only 4 essential fields for employee creation
- Automatic generation of internal system fields
- Clean, user-friendly API interface

### ✅ Smart Data Handling
- **Name parsing**: Automatically splits full name into first, middle, and last names
- **Department management**: Creates departments automatically if they don't exist
- **Unique identifiers**: Auto-generates National ID and Login ID if not provided
- **Default values**: Sets sensible defaults for required database fields

### ✅ Complete CRUD Operations
- Create employees with minimal required data
- Read employees with clean, simplified response format
- Update any employee field individually or in combination
- Delete employees with proper cleanup of related data

### ✅ Enhanced Search Capabilities
- Search by name, department, phone, email
- Department-based filtering
- Pagination support for all list operations

### ✅ Data Validation
- Email format validation
- Required field validation
- Proper error handling with meaningful messages

## Internal System Fields (Auto-generated)

When you create an employee with the 4 simple fields, the system automatically generates:

- `nationalIDNumber`: Unique 9-digit identifier
- `loginID`: Format: `adventure-works\firstname.lastname{timestamp}`
- `jobTitle`: Defaults to the department name
- `birthDate`: Default placeholder date
- `maritalStatus`: Default 'S' (Single)
- `gender`: Default 'M' (Male)
- `hireDate`: Current date
- Department assignment with default shift

## Response Structure

All API responses follow this format:

### Success Response:
```json
{
  "message": "Operation completed successfully",
  "statusCode": 200,
  "data": { /* employee data */ }
}
```

### List Response:
```json
{
  "message": "Employees retrieved successfully",
  "statusCode": 200,
  "data": [ /* array of employees */ ],
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 10,
    "totalPages": 10
  }
}
```

### Error Response:
```json
{
  "statusCode": 400,
  "message": "Error description",
  "error": "Bad Request"
}
```

## Running the Application

1. Ensure SQL Server is running with AdventureWorks2022 database
2. Install dependencies: `npm install`
3. Generate Prisma client: `npx prisma generate`
4. Start the application: `npm run start:dev`
5. API available at: `http://localhost:3000`

## Environment Variables (`.env`)

```env
DATABASE_URL="sqlserver://localhost:1433;database=AdventureWorks2022;user=sa;password=TuPasswordSeguro123!;encrypt=false;trustServerCertificate=true"
JWT_SECRET="your-super-secret-jwt-key-here"
JWT_EXPIRES_IN="7d"
```

---

## Summary

This simplified Employee API focuses on the essential data needed for employee management:
- **name**: Employee's full name
- **departamento**: Work department/area
- **personPhone**: Contact phone number  
- **email**: Email address

The system handles all the complex database relationships and generates the necessary internal fields automatically, providing a clean and simple interface for employee management operations.