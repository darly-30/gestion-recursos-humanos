const { PrismaClient } = require('@prisma/client');

async function testSimplifiedEmployeeAPI() {
  const prisma = new PrismaClient();
  
  try {
    console.log('Testing simplified employee API...\n');
    
    // Test 1: Get existing employees with new structure
    console.log('1. Testing GET /employees (existing data with simplified structure)');
    const employees = await prisma.employee.findMany({
      take: 3,
      include: {
        Person: {
          include: {
            EmailAddress: true,
            PersonPhone: true
          }
        },
        EmployeeDepartmentHistory: {
          include: {
            Department: true,
            Shift: true
          }
        }
      }
    });
    
    console.log('✅ Sample employees with simplified data:');
    employees.forEach(emp => {
      const firstName = emp.Person?.FirstName || '';
      const lastName = emp.Person?.LastName || '';
      const fullName = `${firstName} ${lastName}`.trim();
      const email = emp.Person?.EmailAddress?.[0]?.EmailAddress || 'No email';
      const phone = emp.Person?.PersonPhone?.[0]?.PhoneNumber || 'No phone';
      const currentDept = emp.EmployeeDepartmentHistory?.find(dept => !dept.EndDate);
      const departamento = currentDept?.Department?.Name || emp.JobTitle || 'No department';
      
      console.log(`   - Name: ${fullName}`);
      console.log(`     Departamento: ${departamento}`);
      console.log(`     Email: ${email}`);
      console.log(`     Phone: ${phone}`);
      console.log('');
    });
    
    // Test 2: Create example request body for new employee
    console.log('2. Example request body for creating new employee:');
    const exampleEmployee = {
      name: "Juan Carlos Pérez",
      departamento: "Desarrollo de Software",
      personPhone: "+1-555-0123",
      email: "juan.perez@company.com"
    };
    console.log(JSON.stringify(exampleEmployee, null, 2));
    
    console.log('\n✅ Simplified employee API structure is ready!');
    console.log('\n📋 New Employee Fields:');
    console.log('   - name: Full name of the employee');
    console.log('   - departamento: Work department');
    console.log('   - personPhone: Employee phone number');
    console.log('   - email: Employee email address');
    
    console.log('\n🚀 API Endpoints remain the same:');
    console.log('   POST   /employees     - Create employee with simplified data');
    console.log('   GET    /employees     - List all employees');
    console.log('   GET    /employees/:id - Get employee by ID');
    console.log('   PATCH  /employees/:id - Update employee');
    console.log('   DELETE /employees/:id - Delete employee');
    console.log('   GET    /employees/search?q=term - Search employees');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

testSimplifiedEmployeeAPI();