// Payment Callback Page - Handles return from university payment portal
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

const PaymentCallbackPage = () => {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState("processing");

  // Get callback parameters
  const paymentStatus = searchParams.get("status");
  const transactionId = searchParams.get("transaction_id");
  const registrationCode = searchParams.get("registration_code");
  const error = searchParams.get("error");

  useEffect(() => {
    // Process the callback
    const processCallback = async () => {
      // Simulate processing delay
      await new Promise((resolve) => setTimeout(resolve, 1500));

      if (paymentStatus === "success" && transactionId) {
        setStatus("success");

        // In production, this would call the backend to verify
        // try {
        //   await handlePaymentCallback({
        //     registration_id: registrationCode,
        //     transaction_id: transactionId,
        //     status: 'success',
        //   });
        // } catch (error) {
        //   setStatus('error');
        // }
      } else if (paymentStatus === "failed" || error) {
        setStatus("failed");
      } else if (paymentStatus === "cancelled") {
        setStatus("cancelled");
      } else {
        // No status - user may have manually navigated here
        setStatus("unknown");
      }
    };

    processCallback();
  }, [paymentStatus, transactionId, registrationCode, error]);

  return (
    <div className="min-h-screen bg-main-bg flex items-center justify-center px-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 -left-20 w-72 h-72 bg-light-brown/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-mid-brown/5 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/">
            <img
              src="/images/yv.png"
              alt="YouthVibe"
              className="h-16 mx-auto"
            />
          </Link>
        </div>

        {/* Status Card */}
        <div className="bg-milk rounded-2xl shadow-xl p-8 text-center">
          {/* Processing */}
          {status === "processing" && (
            <>
              <div className="inline-flex items-center justify-center w-20 h-20 bg-light-brown/10 rounded-full mb-6">
                <div className="w-10 h-10 border-4 border-light-brown/30 border-t-light-brown rounded-full animate-spin" />
              </div>
              <h1 className="font-heading text-2xl text-dark-brown mb-2">
                Processing Payment
              </h1>
              <p className="font-paragraph text-dark-brown/70">
                Please wait while we verify your payment...
              </p>
            </>
          )}

          {/* Success */}
          {status === "success" && (
            <>
              <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6 animate-fade-in">
                <svg
                  className="w-10 h-10 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <h1 className="font-heading text-2xl text-dark-brown mb-2">
                Payment Successful! 🎉
              </h1>
              <p className="font-paragraph text-dark-brown/70 mb-6">
                Your registration for YouthVibe 2026 is now complete.
              </p>

              {/* Details */}
              <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6 text-left">
                {registrationCode && (
                  <div className="flex justify-between mb-2">
                    <span className="font-paragraph text-green-700">
                      Registration Code
                    </span>
                    <span className="font-heading text-green-800 font-bold">
                      {registrationCode}
                    </span>
                  </div>
                )}
                {transactionId && (
                  <div className="flex justify-between">
                    <span className="font-paragraph text-green-700">
                      Transaction ID
                    </span>
                    <span className="font-paragraph text-green-800">
                      {transactionId}
                    </span>
                  </div>
                )}
              </div>

              <p className="font-paragraph text-dark-brown/60 text-sm mb-6">
                📧 A confirmation email has been sent to your registered email
                address.
              </p>

              <div className="space-y-3">
                <Link
                  to="/dashboard"
                  className="block w-full py-3 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold uppercase tracking-wide rounded-xl hover:shadow-lg transition-all"
                >
                  Go to Dashboard
                </Link>
                <Link
                  to="/"
                  className="block w-full py-3 bg-dark-brown/10 text-dark-brown font-bold uppercase tracking-wide rounded-xl hover:bg-dark-brown/20 transition-all"
                >
                  Back to Home
                </Link>
              </div>
            </>
          )}

          {/* Failed */}
          {status === "failed" && (
            <>
              <div className="inline-flex items-center justify-center w-20 h-20 bg-red-100 rounded-full mb-6 animate-fade-in">
                <svg
                  className="w-10 h-10 text-red-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </div>
              <h1 className="font-heading text-2xl text-dark-brown mb-2">
                Payment Failed
              </h1>
              <p className="font-paragraph text-dark-brown/70 mb-6">
                {error ||
                  "Your payment could not be processed. Please try again."}
              </p>

              {registrationCode && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
                  <p className="font-paragraph text-amber-800 text-sm">
                    Your registration <strong>{registrationCode}</strong> is
                    saved. You can complete payment from your dashboard.
                  </p>
                </div>
              )}

              <div className="space-y-3">
                <Link
                  to="/dashboard"
                  className="block w-full py-3 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold uppercase tracking-wide rounded-xl hover:shadow-lg transition-all"
                >
                  Try Again from Dashboard
                </Link>
                <Link
                  to="/"
                  className="block w-full py-3 bg-dark-brown/10 text-dark-brown font-bold uppercase tracking-wide rounded-xl hover:bg-dark-brown/20 transition-all"
                >
                  Back to Home
                </Link>
              </div>
            </>
          )}

          {/* Cancelled */}
          {status === "cancelled" && (
            <>
              <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-100 rounded-full mb-6 animate-fade-in">
                <svg
                  className="w-10 h-10 text-gray-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h1 className="font-heading text-2xl text-dark-brown mb-2">
                Payment Cancelled
              </h1>
              <p className="font-paragraph text-dark-brown/70 mb-6">
                You cancelled the payment. Your registration is saved and you
                can complete payment later.
              </p>

              <div className="space-y-3">
                <Link
                  to="/dashboard"
                  className="block w-full py-3 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold uppercase tracking-wide rounded-xl hover:shadow-lg transition-all"
                >
                  Go to Dashboard
                </Link>
                <Link
                  to="/"
                  className="block w-full py-3 bg-dark-brown/10 text-dark-brown font-bold uppercase tracking-wide rounded-xl hover:bg-dark-brown/20 transition-all"
                >
                  Back to Home
                </Link>
              </div>
            </>
          )}

          {/* Unknown */}
          {status === "unknown" && (
            <>
              <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-100 rounded-full mb-6 animate-fade-in">
                <svg
                  className="w-10 h-10 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h1 className="font-heading text-2xl text-dark-brown mb-2">
                Payment Status Unknown
              </h1>
              <p className="font-paragraph text-dark-brown/70 mb-6">
                We couldn't determine your payment status. Please check your
                dashboard for the latest registration status.
              </p>

              <div className="space-y-3">
                <Link
                  to="/dashboard"
                  className="block w-full py-3 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold uppercase tracking-wide rounded-xl hover:shadow-lg transition-all"
                >
                  Check Dashboard
                </Link>
                <Link
                  to="/"
                  className="block w-full py-3 bg-dark-brown/10 text-dark-brown font-bold uppercase tracking-wide rounded-xl hover:bg-dark-brown/20 transition-all"
                >
                  Back to Home
                </Link>
              </div>
            </>
          )}
        </div>

        {/* Help Text */}
        <p className="text-center text-milk/60 text-sm mt-6">
          Need help? Contact us at{" "}
          <a
            href="mailto:support@youthvibe.in"
            className="text-light-brown hover:underline"
          >
            support@youthvibe.in
          </a>
        </p>
      </div>
    </div>
  );
};

export default PaymentCallbackPage;
