/**
 * Quick Test Script for SANJANA STEEL CRAFT Lead Notification System
 * Run: node test_enquiry.js
 */
const payload = {
  name: "Vikram Singhania",
  company: "Apex Infrastructure & Engineering",
  email: "vikram.s@apexinfra.example.com",
  phone: "+91 98201 12345",
  division: "Safety Screening",
  subject: "Requirement for 42-Storey Residential Perimeter Safety Screens",
  message: "We require high-rise perimeter safety screens with integrated working platforms and debris nets for our upcoming commercial tower project in Worli, Mumbai. Please provide technical specifications and commercial proposal.",
  captchaToken: "cf-turnstile-test-pass-token"
};

async function testSubmit() {
  const apiUrl = "http://localhost:4000/api/enquiries/contact";
  console.log(`Submitting test enquiry to ${apiUrl} ...`);
  try {
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const status = response.status;
    const data = await response.json();
    console.log("Response status:", status);
    console.log("Response body:", JSON.stringify(data, null, 2));
    console.log("Check backend/logs/dispatched_enquiries.json to inspect the dispatched email payload.");
  } catch (err) {
    console.error("Test error:", err.message);
  }
}

testSubmit();

