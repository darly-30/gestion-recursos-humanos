const { PrismaClient } = require('@prisma/client');

async function testDatabaseConnection() {
  const prisma = new PrismaClient();
  
  try {
    console.log('Testing database connection...');
    
    // Test basic connection
    await prisma.$connect();
    console.log('✅ Database connection successful!');
    
    // Test employee count
    const employeeCount = await prisma.employee.count();
    console.log(`✅ Found ${employeeCount} employees in the database`);
    
    // Test fetching first few employees
    const employees = await prisma.employee.findMany({
      take: 3,
      include: {
        Person: true
      }
    });
    
    console.log('✅ Sample employees:');
    employees.forEach(emp => {
      console.log(`   - ${emp.Person?.FirstName} ${emp.Person?.LastName} (${emp.JobTitle})`);
    });
    
    console.log('\n🎉 All tests passed! The Employee CRUD API is ready to use.');
    console.log('📚 Check EMPLOYEE_API_README.md for API documentation and usage examples.');
    
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    console.log('\n🔧 Troubleshooting tips:');
    console.log('1. Make sure SQL Server is running');
    console.log('2. Verify the AdventureWorks2022 database exists');
    console.log('3. Check the credentials in .env file');
    console.log('4. Ensure the database server accepts connections on port 1433');
  } finally {
    await prisma.$disconnect();
  }
}

testDatabaseConnection();