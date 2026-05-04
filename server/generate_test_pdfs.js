const { PDFDocument, rgb, StandardFonts } = require('pdf-lib');
const fs = require('fs');

async function createPdfs() {
    // 1. Create Roadmap PDF
    const roadmapDoc = await PDFDocument.create();
    const page1 = roadmapDoc.addPage();
    const font = await roadmapDoc.embedFont(StandardFonts.Helvetica);
    page1.drawText('React Development Roadmap Notes', { x: 50, y: 800, size: 20, font });
    page1.drawText('Key Topics: JSX, Components, State, Props, and Lifecycle Methods.', { x: 50, y: 750, size: 12, font });
    page1.drawText('Specific Lifecycle Methods: componentDidMount, componentDidUpdate, componentWillUnmount.', { x: 50, y: 730, size: 10, font });
    const roadmapBytes = await roadmapDoc.save();
    fs.writeFileSync('test_roadmap.pdf', roadmapBytes);

    // 2. Create Mismatching Resume PDF
    const resumeDoc = await PDFDocument.create();
    const page2 = resumeDoc.addPage();
    page2.drawText('John Doe - Java Backend Engineer', { x: 50, y: 800, size: 20, font });
    page2.drawText('Skills: Java 17, Spring Boot, Hibernate, PostgreSQL, Redis, Docker.', { x: 50, y: 750, size: 12, font });
    page2.drawText('Experience: 5 years building microservices for financial institutions.', { x: 50, y: 730, size: 10, font });
    page2.drawText('Note: No experience with React or Frontend technologies.', { x: 50, y: 710, size: 10, font });
    const resumeBytes = await resumeDoc.save();
    fs.writeFileSync('test_resume.pdf', resumeBytes);

    console.log('Test PDFs generated successfully.');
}

createPdfs();
