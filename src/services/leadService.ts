import { Lead } from "../types";

export const captureLead = async (leadData: Partial<Lead>) => {
  try {
    const response = await fetch("/api/leads", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(leadData),
    });
    return await response.json();
  } catch (error) {
    console.error("Lead capture failed:", error);
    return { success: false, error };
  }
};

export const fetchLeads = async () => {
  try {
    const response = await fetch("/api/leads");
    return await response.json();
  } catch (error) {
    console.error("Fetch leads failed:", error);
    return [];
  }
};
