/**
 * Quick Test Script for SANJANA STEEL CRAFT Lead Notification System
 * Run: node test_enquiry.js
 */
const payload = {
  name: "Arjun Mehta",
  company: "Godrej Properties",
  email: "arjun.m@godrejproperties.example.com",
  phone: "+91 98200 55432",
  division: "Sanjana Structures",
  subject: "Inquiry for Heavy Slab Formwork",
  message: "We would like to request technical details and a quote for modular formwork panels for our new residential high-rise project.",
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

