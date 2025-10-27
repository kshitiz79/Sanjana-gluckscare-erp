import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from './../../context/AuthContext';
import { loginUser, checkEmailRegistered, sendEmailOTP, emailLogin } from '../../api/authApi';
import {
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
  FiUser,
  FiShield,
  FiArrowRight,
  FiAlertCircle,
  FiHeart,
  FiMapPin,
  FiCheckCircle,
  FiSend,
  FiX
} from 'react-icons/fi';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  // Email OTP Login States
  const [showEmailOTPModal, setShowEmailOTPModal] = useState(false);
  const [emailOTPEmail, setEmailOTPEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [emailOTPLoading, setEmailOTPLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [emailOTPError, setEmailOTPError] = useState('');
  const [emailOTPSuccess, setEmailOTPSuccess] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // This makes the API call and gets the response
      const data = await loginUser(email, password);
      // Login response received

      // Merge headOffice into user object
      const userData = {
        ...data.user,
        headOffice: data.user.headOffice || data.headOffice?.id || null
      };

      // This now just updates the store (no additional API call)
      await login(userData, data.token);

      // Save credentials if remember me is checked
      if (rememberMe) {
        localStorage.setItem('rememberedEmail', email);
      } else {
        localStorage.removeItem('rememberedEmail');
      }

      // Check for redirectAfterLogin value
      const redirectPath = localStorage.getItem('redirectAfterLogin');

      // Small delay to ensure auth state propagates before navigation
      setTimeout(() => {
        if (redirectPath && redirectPath !== '/' && redirectPath !== '/') {
          // Remove the redirect path from localStorage
          localStorage.removeItem('redirectAfterLogin');
          // Redirect to the stored path
          navigate(redirectPath, { replace: true });
        } else if (userData.role === 'Admin') {
          navigate('/admin-dashboard', { replace: true });
        } else {
          navigate('/mr-dashboard', { replace: true });
        }
      }, 100);
    } catch (err) {
      // Login error
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  // Email OTP Login Functions
  const handleEmailOTPLogin = async () => {
    if (!emailOTPEmail) {
      setEmailOTPError('Please enter your email address');
      return;
    }

    setEmailOTPLoading(true);
    setEmailOTPError('');
    setEmailOTPSuccess('');

    try {
      // First check if email is registered
      await checkEmailRegistered(emailOTPEmail);

      // Send OTP
      await sendEmailOTP(emailOTPEmail);

      setOtpSent(true);
      setEmailOTPSuccess('OTP sent successfully to your email!');
    } catch (err) {
      // Email OTP error
      setEmailOTPError(err.message || 'Failed to send OTP. Please try again.');
    } finally {
      setEmailOTPLoading(false);
    }
  };

  const handleVerifyOTPAndLogin = async () => {
    if (!otp || otp.length !== 4) {
      setEmailOTPError('Please enter a valid 4-digit OTP');
      return;
    }

    setEmailOTPLoading(true);
    setEmailOTPError('');

    try {
      const data = await emailLogin(emailOTPEmail, otp);
      // Email login response received

      // Merge headOffice into user object
      const userData = {
        ...data.user,
        headOffice: data.user.headOffice || data.headOffice?.id || null
      };

      await login(userData, data.token);

      setShowEmailOTPModal(false);

      // Check for redirectAfterLogin value
      const redirectPath = localStorage.getItem('redirectAfterLogin');

      // Small delay to ensure auth state propagates before navigation
      setTimeout(() => {
        if (redirectPath && redirectPath !== '/' && redirectPath !== '/') {
          // Remove the redirect path from localStorage
          localStorage.removeItem('redirectAfterLogin');
          // Redirect to the stored path
          navigate(redirectPath, { replace: true });
        } else if (userData.role === 'Admin') {
          navigate('/admin-dashboard', { replace: true });
        } else {
          navigate('/mr-dashboard', { replace: true });
        }
      }, 100);
    } catch (err) {
      // OTP verification error
      setEmailOTPError(err.message || 'Invalid OTP. Please try again.');
    } finally {
      setEmailOTPLoading(false);
    }
  };

  const resetEmailOTPModal = () => {
    setShowEmailOTPModal(false);
    setEmailOTPEmail('');
    setOtp('');
    setOtpSent(false);
    setEmailOTPError('');
    setEmailOTPSuccess('');
    setEmailOTPLoading(false);
  };

  // Load remembered email on component mount
  React.useEffect(() => {
    const rememberedEmail = localStorage.getItem('rememberedEmail');
    if (rememberedEmail) {
      setEmail(rememberedEmail);
      setRememberMe(true);
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-orange-50 flex">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#c71d51] via-[#cc2454] to-[#c71d51] relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-medical-pattern opacity-10"></div>

        {/* Decorative Elements */}
        <div className="absolute top-20 left-20 w-32 h-32 bg-white/10 rounded-full"></div>
        <div className="absolute bottom-32 right-16 w-24 h-24 bg-[#efa102]/20 rounded-full"></div>
        <div className="absolute top-1/2 left-10 w-16 h-16 bg-white/5 rounded-full"></div>

        <div className="flex flex-col justify-center items-center text-white p-12 relative z-10">
          {/* Logo */}
          <div className="mb-8 bg-white pb-3 pt-10 px-10">
            <img
              src="https://gluckscare.com/logo.png"
              alt="GlucksCare Pharmaceuticals"
              className="h-20 w-auto mb-6 drop-shadow-lg"
            />
          </div>

          {/* Welcome Text */}
          <div className="text-center max-w-md">
            <h1 className="text-4xl font-bold mb-6 leading-tight">
              Welcome to GlucksCare Pharmaceuticals
            </h1>
            <p className="text-lg text-white/90 leading-relaxed mb-8">
              Gluckscare Pharmaceuticals is a trusted name in healthcare, dedicated to delivering high-quality, science-backed medicines and wellness solutions.
            </p>

            {/* Company Info */}
            <div className="space-y-4 text-white/80">
              <div className="flex items-center justify-center">
                <FiMapPin className="w-5 h-5 mr-2" />
                <span>Headquartered in Noida, India</span>
              </div>
              <div className="flex items-center justify-center">
                <FiHeart className="w-5 h-5 mr-2" />
                <span>Making healthcare accessible & affordable</span>
              </div>
            </div>
          </div>

          {/* Mission Statement */}
          <div className="mt-12 p-6 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20">
            <p className="text-sm text-white/90 text-center leading-relaxed">
              "With a growing portfolio that spans key therapeutic areas from general health and chronic care to specialized formulations, we combine research, innovation, and global manufacturing standards to create products that truly make a difference."
            </p>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <img
              src="https://gluckscare.com/logo.png"
              alt="GlucksCare Pharmaceuticals"
              className="h-16 w-auto mx-auto mb-4"
            />
          </div>

          {/* Login Card */}
          <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-8 relative overflow-hidden">
            {/* Decorative Elements */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#c71d51]/10 to-[#efa102]/10 rounded-full -translate-y-16 translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-[#cc2454]/10 to-[#efa102]/10 rounded-full translate-y-12 -translate-x-12"></div>

            {/* Header */}
            <div className="text-center mb-8 relative">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-[#c71d51] to-[#cc2454] rounded-2xl mb-4 shadow-lg">
                <FiShield className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back</h1>
              <p className="text-gray-600">Sign in to access your dashboard</p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center animate-shake">
                <FiAlertCircle className="w-5 h-5 text-red-600 mr-3 flex-shrink-0" />
                <span className="text-red-800 text-sm">{error}</span>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleLogin} className="space-y-6">
              {/* Email Field */}
              <div className="space-y-2">
                <label htmlFor="email" className="block text-sm font-semibold text-gray-700">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <FiMail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#c71d51] focus:border-transparent transition-all duration-200 bg-white/50 backdrop-blur-sm"
                    placeholder="Enter your email"
                    required
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="space-y-2">
                <label htmlFor="password" className="block text-sm font-semibold text-gray-700">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <FiLock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-12 pr-12 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#c71d51] focus:border-transparent transition-all duration-200 bg-white/50 backdrop-blur-sm"
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showPassword ? <FiEyeOff className="h-5 w-5" /> : <FiEye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 text-[#c71d51] focus:ring-[#c71d51] border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-600">Remember me</span>
                </label>
                <button
                  type="button"
                  className="text-sm text-[#c71d51] hover:text-[#cc2454] font-medium transition-colors"
                >
                  Forgot password?
                </button>
              </div>

              {/* Login Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-[#c71d51] to-[#cc2454] text-white py-3 px-4 rounded-xl font-semibold shadow-lg hover:shadow-sm transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center"
              >
                {loading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Signing in...
                  </div>
                ) : (
                  <div className="flex items-center">
                    <FiUser className="mr-2" />
                    Sign In
                    <FiArrowRight className="ml-2" />
                  </div>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="flex items-center my-6">
              <div className="flex-1 border-t border-gray-300"></div>
              <span className="px-3 text-sm text-gray-500 bg-white">or</span>
              <div className="flex-1 border-t border-gray-300"></div>
            </div>

            {/* Login via Email Button */}
            <button
              type="button"
              onClick={() => setShowEmailOTPModal(true)}
              className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white py-3 px-4 rounded-xl font-semibold shadow-lg hover:shadow-sm transform hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center"
            >
              <FiMail className="mr-2" />
              Login via Email (OTP)
              <FiArrowRight className="ml-2" />
            </button>

            {/* Footer */}
            <div className="mt-8 text-center">
              <p className="text-sm text-gray-600">
                Don't have an account?{' '}
                <button className="text-[#c71d51] hover:text-[#cc2454] font-medium transition-colors">
                  Contact Administrator
                </button>
              </p>
            </div>

            {/* Security Badge */}
            <div className="mt-6 flex items-center justify-center text-xs text-gray-500">
              <FiShield className="w-4 h-4 mr-1" />
              <span>Secured with 256-bit SSL encryption</span>
            </div>
          </div>

          {/* Company Info */}
          <div className="text-center mt-6">
            <p className="text-sm text-gray-600">
              © 2025 GlucksCare Pharmaceuticals. All rights reserved.
            </p>
          </div>
        </div>
      </div>

      {/* Email OTP Modal */}
      {showEmailOTPModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 relative">
            {/* Close button */}
            <button
              onClick={resetEmailOTPModal}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <FiX className="w-5 h-5" />
            </button>

            {/* Modal Header */}
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-green-500 to-green-600 rounded-2xl mb-4 shadow-lg">
                <FiMail className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Email Login</h2>
              <p className="text-gray-600">
                {!otpSent ? 'Enter your email to receive an OTP' : 'Enter the OTP sent to your email'}
              </p>
            </div>

            {/* Error Message */}
            {emailOTPError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center">
                <FiAlertCircle className="w-5 h-5 text-red-600 mr-3 flex-shrink-0" />
                <span className="text-red-800 text-sm">{emailOTPError}</span>
              </div>
            )}

            {/* Success Message */}
            {emailOTPSuccess && (
              <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-xl flex items-center">
                <FiCheckCircle className="w-5 h-5 text-green-600 mr-3 flex-shrink-0" />
                <span className="text-green-800 text-sm">{emailOTPSuccess}</span>
              </div>
            )}

            {!otpSent ? (
              /* Email Input Stage */
              <>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <FiMail className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="email"
                        value={emailOTPEmail}
                        onChange={(e) => setEmailOTPEmail(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                        placeholder="Enter your registered email"
                        autoFocus
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <button
                    type="button"
                    onClick={resetEmailOTPModal}
                    className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleEmailOTPLogin}
                    disabled={emailOTPLoading || !emailOTPEmail}
                    className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white py-3 px-4 rounded-xl font-semibold shadow-lg hover:shadow-sm transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center"
                  >
                    {emailOTPLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                        Sending...
                      </>
                    ) : (
                      <>
                        <FiSend className="mr-2" />
                        Send OTP
                      </>
                    )}
                  </button>
                </div>
              </>
            ) : (
              /* OTP Input Stage */
              <>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Enter OTP
                    </label>
                    <input
                      type="text"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, '').slice(0, 4))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 text-center text-2xl tracking-widest"
                      placeholder="1234"
                      maxLength={4}
                      autoFocus
                    />
                    <p className="text-sm text-gray-500 mt-2 text-center">
                      OTP sent to {emailOTPEmail}
                    </p>
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setOtpSent(false);
                      setOtp('');
                      setEmailOTPError('');
                      setEmailOTPSuccess('');
                    }}
                    className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleVerifyOTPAndLogin}
                    disabled={emailOTPLoading || otp.length !== 4}
                    className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white py-3 px-4 rounded-xl font-semibold shadow-lg hover:shadow-sm transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center"
                  >
                    {emailOTPLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                        Verifying...
                      </>
                    ) : (
                      <>
                        <FiCheckCircle className="mr-2" />
                        Login
                      </>
                    )}
                  </button>
                </div>

                {/* Resend OTP */}
                <div className="text-center mt-4">
                  <button
                    type="button"
                    onClick={handleEmailOTPLogin}
                    disabled={emailOTPLoading}
                    className="text-sm text-green-600 hover:text-green-700 font-medium transition-colors"
                  >
                    Resend OTP
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <style>{`
  .bg-grid-pattern {
    background-image: radial-gradient(circle, #e5e7eb 1px, transparent 1px);
    background-size: 20px 20px;
  }
  
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-5px); }
    75% { transform: translateX(5px); }
  }
  
  .animate-shake {
    animation: shake 0.5s ease-in-out;
  }
`}</style>

    </div>
  );
};

export default Login;