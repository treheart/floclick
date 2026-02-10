import { NextRequest, NextResponse } from "next/server";

interface SubscribeRequestBody {
  email: string;
  firstName: string;
  path: string;
  result: string;
  bottleneckTitle?: string;
  answers?: Record<string, string>;
}

// Map answer values to human-readable labels for Beehiiv
function getAnswerLabel(questionId: string, value: string): string {
  const answerLabels: Record<string, Record<string, string>> = {
    // Global Questions
    q1_teamSize: {
      "1-4": "1-4 employees (Solo/Micro)",
      "5-20": "5-20 employees (Growing)",
      "21-50": "21-50 employees (Scaling)",
      "50+": "50+ employees (Established)",
    },
    q2_bottleneck: {
      A: "Internal chaos (Operations)",
      B: "Deals dying (Revenue)",
      C: "Clients quiet (Retention)",
    },
    // Tools (Path Specific)
    q3_tools: {
      manual: "Spreadsheets / Manual emails",
      basic_pm: "Asana / Trello / Monday (Basic)",
      advanced_pm: "ClickUp / Jira (Advanced)",
      manual_proposals: "Manually writing emails & PDFs",
      esign_tools: "PandaDoc / DocuSign",
      crm_automation: "CRM Automation",
      reactive: "Wait for them to ask",
      manual_reports: "Manual monthly reports",
      automated: "Automated dashboards",
    },
    // Urgency & Budget
    q4_urgency: {
      critical: "Critical - ASAP",
      high: "High - Hurting growth",
      medium: "Medium - Annoying",
    },
    q5_budget: {
      "<1k": "Less than $1,000/mo",
      "1k-5k": "$1,000 - $5,000/mo",
      "5k+": "$5,000+/mo",
    },
  };

  return answerLabels[questionId]?.[value] || value;
}

export async function POST(request: NextRequest) {
  try {
    const body: SubscribeRequestBody = await request.json();
    const { email, firstName, path, result, bottleneckTitle, answers } = body;

    // Validate required fields
    if (!email || !firstName) {
      return NextResponse.json(
        { error: "Email and first name are required" },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Invalid email format" },
        { status: 400 }
      );
    }

    const apiKey = process.env.BEEHIIV_API_KEY;
    const publicationId = process.env.BEEHIIV_PUBLICATION_ID;

    if (!apiKey || !publicationId) {
      console.error("Missing Beehiiv credentials");
      return NextResponse.json(
        { error: "Server configuration error" },
        { status: 500 }
      );
    }

    // Subscribe to Beehiiv
    const response = await fetch(
      `https://api.beehiiv.com/v2/publications/${publicationId}/subscriptions`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          reactivate_existing: true,
          send_welcome_email: true,
          custom_fields: [
            { name: "first_name", value: firstName },
            { name: "quiz_path", value: path }, // A, B, or C
            { name: "quiz_result", value: result }, // Result subtitle
            { name: "bottleneck_type", value: bottleneckTitle || "" }, // Full bottleneck title
            { name: "quiz_date", value: new Date().toISOString().split("T")[0] }, // YYYY-MM-DD
            // Individual answers for segmentation
            ...(answers
              ? Object.entries(answers).map(([questionId, value]) => ({
                name: `answer_${questionId.toLowerCase()}`,
                value: getAnswerLabel(questionId, value),
              }))
              : []),
            // Also store raw answers as JSON for reference
            ...(answers ? [{ name: "quiz_answers_raw", value: JSON.stringify(answers) }] : []),
          ],
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("Beehiiv API error:", errorData);

      // Handle specific Beehiiv errors
      if (response.status === 409) {
        // Already subscribed - this is okay
        return NextResponse.json({ success: true, message: "Already subscribed" });
      }

      return NextResponse.json(
        { error: "Failed to subscribe. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Subscribe error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
