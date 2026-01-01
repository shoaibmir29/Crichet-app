'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import { supabase } from '@/lib/supabase';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import { isValidEmail, isValidPhone } from '@/lib/utils';

export default function CheckoutForm() {
  const router = useRouter();
  const { items, total, clearCart } = useCart();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
  });

  // OTP verification state
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [otpAttempts, setOtpAttempts] = useState(0);

  // Debug modal state changes
  useEffect(() => {
    console.log('🔔 showSuccessModal state changed to:', showSuccessModal);
    console.log('🔔 orderId state:', orderId);
  }, [showSuccessModal, orderId]);

  // Resend timer countdown
  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => {
        setResendTimer(resendTimer - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!isValidEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone is required';
    } else if (!isValidPhone(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Delivery address is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const sendOtp = async () => {
    // Validate email first
    if (!formData.email.trim()) {
      setErrors({ email: 'Email is required' });
      return;
    }

    if (!isValidEmail(formData.email)) {
      setErrors({ email: 'Please enter a valid email address' });
      return;
    }

    setSendingOtp(true);

    try {
      // Always use signInWithOtp with shouldCreateUser: true
      // This will send OTP for existing users and create+send for new users
      const { error } = await supabase.auth.signInWithOtp({
        email: formData.email,
        options: {
          shouldCreateUser: true, // Create user if they don't exist
          emailRedirectTo: undefined,
          data: {
            isCheckoutUser: true, // Mark as checkout user
          }
        },
      });

      if (error) {
        // Check if it's a rate limit error
        if (error.message.includes('can only request this after')) {
          const match = error.message.match(/after (\d+) seconds/);
          const seconds = match ? match[1] : '60';
          setResendTimer(parseInt(seconds));
          showToast(`Please wait ${seconds} seconds before requesting another OTP`, 'info');
          return;
        }
        throw error;
      }

      // Calculate timer based on attempts: 60s, 120s, 180s
      const newAttempts = otpAttempts + 1;
      setOtpAttempts(newAttempts);

      let timerDuration = 60; // First attempt
      if (newAttempts === 2) {
        timerDuration = 120; // Second attempt
      } else if (newAttempts >= 3) {
        timerDuration = 180; // Third attempt and beyond
      }

      setOtpSent(true);
      setResendTimer(timerDuration);
      showToast('OTP sent to your email! Please check your inbox.', 'success');
    } catch (error: any) {
      console.error('Error sending OTP:', error);
      showToast(`Failed to send OTP: ${error.message}`, 'error');
    } finally {
      setSendingOtp(false);
    }
  };

  const verifyOtp = async () => {
    if (!otpCode.trim() || otpCode.length < 6) {
      setErrors({ otp: 'Please enter the complete OTP code' });
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.verifyOtp({
        email: formData.email,
        token: otpCode,
        type: 'email',
      });

      if (error) throw error;

      setOtpVerified(true);
      setResendTimer(0); // Clear timer
      showToast('Email verified successfully!', 'success');

      // Sign out immediately after verification (we don't need the session)
      await supabase.auth.signOut();
    } catch (error: any) {
      console.error('Error verifying OTP:', error);
      setErrors({ otp: 'Invalid OTP. Please try again.' });
      showToast('Invalid OTP. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    // Check if email is verified
    if (!otpVerified) {
      showToast('Please verify your email with OTP first', 'error');
      return;
    }

    setLoading(true);

    try {
      console.log('📦 Submitting order...');
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: formData.name,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          items: items.map(item => ({
            productId: item.id,
            name: item.name,
            quantity: item.quantity,
            price: item.price,
          })),
          total,
        }),
      });

      const data = await response.json();
      console.log('📦 Response:', data);

      if (!response.ok) {
        throw new Error(data.error || 'Order submission failed');
      }

      if (!data.orderId) {
        throw new Error('No order ID received');
      }

      console.log('✅ Order successful:', data.orderId);
      setOrderId(data.orderId);
      clearCart();

      // Show success toast
      showToast(`Order placed successfully! Order ID: ${data.orderId}`, 'success');

      // Show modal
      setShowSuccessModal(true);
      console.log('✅ Modal state set to true, orderId:', data.orderId);
    } catch (error: any) {
      console.error('❌ Checkout error:', error);
      alert(`Failed to submit order: ${error.message || 'Please try again.'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleContinueShopping = () => {
    setShowSuccessModal(false);
    router.push('/');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Full Name"
        name="name"
        required
        value={formData.name}
        onChange={handleChange}
        error={errors.name}
        placeholder="John Doe"
      />

      <div>
        <Input
          label="Email"
          name="email"
          type="email"
          required
          value={formData.email}
          onChange={(e) => {
            handleChange(e);
            // Reset OTP state if email changes
            if (otpSent || otpVerified) {
              setOtpSent(false);
              setOtpVerified(false);
              setOtpCode('');
              setResendTimer(0);
              setOtpAttempts(0);
            }
          }}
          error={errors.email}
          placeholder="john@example.com"
          disabled={otpVerified}
        />

        {!otpVerified && !otpSent && (
          <Button
            type="button"
            onClick={sendOtp}
            loading={sendingOtp}
            variant="secondary"
            size="sm"
            className="mt-2"
          >
            Send OTP
          </Button>
        )}

        {otpSent && !otpVerified && (
          <div className="mt-3 space-y-2">
            <Input
              label="Enter OTP Code"
              value={otpCode}
              onChange={(e) => {
                setOtpCode(e.target.value);
                if (errors.otp) {
                  setErrors(prev => ({ ...prev, otp: '' }));
                }
              }}
              error={errors.otp}
              placeholder="Enter the code from your email"
            />
            <div className="flex gap-2">
              <Button
                type="button"
                onClick={verifyOtp}
                loading={loading}
                size="sm"
              >
                Verify OTP
              </Button>
              <Button
                type="button"
                onClick={sendOtp}
                loading={sendingOtp}
                disabled={resendTimer > 0}
                variant="secondary"
                size="sm"
              >
                {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend OTP'}
              </Button>
            </div>
          </div>
        )}

        {otpVerified && (
          <div className="mt-2 flex items-center text-green-600 text-sm">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="w-5 h-5 mr-1"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            Email verified
          </div>
        )}
      </div>

      <Input
        label="Phone"
        name="phone"
        type="tel"
        required
        value={formData.phone}
        onChange={handleChange}
        error={errors.phone}
        placeholder="+1 (555) 123-4567"
      />

      <Input
        label="Delivery Address"
        name="address"
        required
        multiline
        rows={3}
        value={formData.address}
        onChange={handleChange}
        error={errors.address}
        placeholder="123 Main St, City, State, ZIP"
      />

      <Button
        type="submit"
        fullWidth
        size="lg"
        loading={loading}
        disabled={!otpVerified}
        className="mt-6"
      >
        {otpVerified
          ? `Place Order (${items.length} ${items.length === 1 ? 'item' : 'items'})`
          : 'Verify Email to Place Order'
        }
      </Button>

      <p className="text-xs text-gray-500 text-center">
        By placing this order, you agree to our terms and conditions
      </p>

      {/* Success Modal */}
      <Modal isOpen={showSuccessModal} onClose={handleContinueShopping}>
        <div className="text-center">
          {/* Success Animation Icon */}
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2.5}
                stroke="currentColor"
                className="w-10 h-10 text-green-600"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
          </div>

          {/* Success Message */}
          <h2 className="text-2xl font-display font-bold text-gray-900 mb-2">
            Order Placed Successfully!
          </h2>
          <p className="text-gray-600 mb-4">
            Thank you for your order from Crochet By Rei!
          </p>

          {/* Order ID */}
          <div className="mb-6">
            <p className="text-sm text-gray-700 mb-3 font-semibold">Your Order ID:</p>
            <div className="bg-gray-50 border-2 border-gray-300 rounded-lg p-4 mb-4">
              <p className="text-2xl font-mono font-bold text-gray-900 text-center mb-2 select-all">
                {orderId}
              </p>
              <p className="text-xs text-gray-500 text-center">
                Click the button below to copy
              </p>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();

                // Try modern clipboard API first
                if (navigator.clipboard && navigator.clipboard.writeText) {
                  navigator.clipboard.writeText(orderId)
                    .then(() => {
                      showToast('Order ID copied!', 'success');
                    })
                    .catch(() => {
                      // Fallback
                      copyFallback();
                    });
                } else {
                  copyFallback();
                }

                function copyFallback() {
                  const input = document.createElement('input');
                  input.value = orderId;
                  input.style.position = 'absolute';
                  input.style.left = '-9999px';
                  document.body.appendChild(input);
                  input.select();
                  input.setSelectionRange(0, 99999);
                  const success = document.execCommand('copy');
                  document.body.removeChild(input);
                  if (success) {
                    showToast('Order ID copied!', 'success');
                  } else {
                    alert('Order ID: ' + orderId + '\n\nPlease copy it manually.');
                  }
                }
              }}
              className="w-full px-6 py-4 bg-green-600 hover:bg-green-700 active:bg-green-800 text-white font-semibold text-lg rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2.5}
                stroke="currentColor"
                className="w-6 h-6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184"
                />
              </svg>
              COPY ORDER ID
            </button>
          </div>

          <p className="text-sm text-gray-600 mb-6">
            You can track your order status anytime using your Order ID.
          </p>

          {/* What's Next */}
          <div className="text-left bg-primary-50 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-gray-900 mb-2 text-sm">What's Next?</h3>
            <ul className="space-y-1.5 text-xs text-gray-700">
              <li className="flex items-start">
                <span className="text-primary-600 mr-2">✓</span>
                <span>We'll prepare your handmade items with love and care</span>
              </li>
              <li className="flex items-start">
                <span className="text-primary-600 mr-2">✓</span>
                <span>Your order will be shipped to the address provided</span>
              </li>
              <li className="flex items-start">
                <span className="text-primary-600 mr-2">✓</span>
                <span>We'll contact you at {formData.email} with updates</span>
              </li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-3">
            <Button
              onClick={() => {
                setShowSuccessModal(false);
                router.push(`/track-order?orderId=${orderId}`);
              }}
              size="lg"
              fullWidth
              variant="primary"
            >
              Track Order Status
            </Button>
            <Button
              onClick={handleContinueShopping}
              size="lg"
              fullWidth
              variant="secondary"
            >
              Continue Shopping
            </Button>
          </div>
        </div>
      </Modal>
    </form>
  );
}
