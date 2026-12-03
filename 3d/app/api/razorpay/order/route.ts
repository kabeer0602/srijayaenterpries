import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { amount, currency = "INR", receipt = `rcpt_${Date.now()}` } = body;

    const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    // If live/test server credentials are provided, generate order via Razorpay API
    if (keyId && keySecret && !keyId.includes("placeholder")) {
      const authHeader = `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`;
      const response = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: authHeader,
        },
        body: JSON.stringify({
          amount: Math.round(Number(amount)), // in paise
          currency,
          receipt,
          payment_capture: 1,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        return NextResponse.json({ error: errorData.error?.description || "Failed to create Razorpay order" }, { status: 500 });
      }

      const orderData = await response.json();
      return NextResponse.json({
        id: orderData.id,
        amount: orderData.amount,
        currency: orderData.currency,
        keyId,
      });
    }

    // Default Sandbox / Direct Test order simulation
    const simulatedOrderId = `order_${Math.random().toString(36).substring(2, 12)}`;
    return NextResponse.json({
      id: simulatedOrderId,
      amount: Math.round(Number(amount)),
      currency,
      keyId: keyId || "rzp_test_51KlubStreetLive",
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
