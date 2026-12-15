
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  UserRound,
  Mail,
  LockKeyhole,
  GraduationCap,
  CheckCircle,
  ShieldCheck,
} from 'lucide-react'

import { useAuth } from '../../context/AuthContext.jsx'

import './SignupPage.css'

const TEST_VERIFICATION_CODE = '123456'

function SignupPage() {
  const navigate = useNavigate()
  const { register } = useAuth()

  const [name, setName] = useState('')
  const [department, setDepartment] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [verificationCode, setVerificationCode] = useState('')
  const [verificationSent, setVerificationSent] = useState(false)
  const [emailVerified, setEmailVerified] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // 이메일 변경 시 기존 인증 초기화
  function handleEmailChange(event) {
    setEmail(event.target.value)
    setVerificationCode('')
    setVerificationSent(false)
    setEmailVerified(false)
    setSuccess('')
    setError('')
  }

  // 테스트용 인증번호 발송
  function handleSendVerification() {
    const normalizedEmail = email.trim().toLowerCase()

    if (!normalizedEmail) {
      setError('학교 이메일을 먼저 입력해 주세요.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.(ac\.kr|edu)$/i.test(normalizedEmail)) {
      setError('학교 이메일 주소를 입력해 주세요. (.ac.kr 또는 .edu)')
      return
    }

    setVerificationSent(true)
    setEmailVerified(false)
    setVerificationCode('')
    setError('')
    setSuccess('테스트 인증번호가 발급되었습니다.')
  }

  // 이메일 인증번호 확인
  function handleVerifyEmail() {
    if (!verificationSent) {
      setError('먼저 인증번호를 발송해 주세요.')
      return
    }

    if (verificationCode.trim() !== TEST_VERIFICATION_CODE) {
      setError('인증번호가 올바르지 않습니다.')
      setEmailVerified(false)
      return
    }

    setEmailVerified(true)
    setError('')
    setSuccess('학교 이메일 인증이 완료되었습니다.')
  }

  // 회원가입 제출
  async function handleSubmit(event) {
    event.preventDefault()

    setError('')
    setSuccess('')

    if (!emailVerified) {
      setError('학교 이메일 인증을 먼저 완료해 주세요.')
      return
    }

    if (password.length < 8) {
      setError('비밀번호는 8자 이상 입력해 주세요.')
      return
    }

    if (password !== confirmPassword) {
      setError('비밀번호 확인이 일치하지 않습니다.')
      return
    }

    try {
      setIsSubmitting(true)

      await register({
        name,
        department,
        email,
        password,
        emailVerified,
      })

      alert('회원가입이 완료되었습니다.')

      navigate('/login', {
        state: {
          registeredEmail: email.trim().toLowerCase(),
        },
      })
    } catch (submitError) {
      setError(
        submitError.message || '회원가입에 실패했습니다.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="signup-page">
      <div className="signup-container">

        {/* 제목 */}
        <header className="signup-header">
          <div className="signup-logo">
            <GraduationCap size={30} />
          </div>

          <h1>CampusConnect 회원가입</h1>

          <p>
            새로운 연결을 시작해 보세요.
            <br />
            학교 이메일로 인증하고 가입할 수 있습니다.
          </p>
        </header>

        {/* 회원가입 폼 */}
        <form
          className="signup-form"
          onSubmit={handleSubmit}
        >

          {/* 이름 */}
          <div className="signup-field">
            <label htmlFor="signup-name">
              이름
            </label>

            <div className="signup-input-wrap">
              <UserRound size={18} />

              <input
                id="signup-name"
                type="text"
                placeholder="이름을 입력해 주세요."
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={30}
                required
              />
            </div>
          </div>

          {/* 학과 */}
          <div className="signup-field">
            <label htmlFor="signup-department">
              학과
            </label>

            <div className="signup-input-wrap">
              <GraduationCap size={18} />

              <input
                id="signup-department"
                type="text"
                placeholder="예: 컴퓨터공학부"
                value={department}
                onChange={(event) =>
                  setDepartment(event.target.value)
                }
                maxLength={50}
                required
              />
            </div>
          </div>

          {/* 학교 이메일 */}
          <div className="signup-field">
            <label htmlFor="signup-email">
              학교 이메일
            </label>

            <div className="signup-email-row">
              <div className="signup-input-wrap">
                <Mail size={18} />

                <input
                  id="signup-email"
                  type="email"
                  placeholder="school@university.ac.kr"
                  value={email}
                  onChange={handleEmailChange}
                  required
                />
              </div>

              <button
                type="button"
                className="signup-verify-send"
                onClick={handleSendVerification}
                disabled={emailVerified}
              >
                {emailVerified ? '인증 완료' : '인증번호 발송'}
              </button>
            </div>

            {verificationSent && !emailVerified && (
              <div className="signup-verification">
                <p>
                  테스트 인증번호가 발급되었습니다.
                  <strong>{TEST_VERIFICATION_CODE}</strong>
                </p>

                <div className="signup-verification-row">
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="인증번호 6자리"
                    value={verificationCode}
                    onChange={(event) => {
                      setVerificationCode(
                        event.target.value.replace(/\D/g, '').slice(0, 6)
                      )
                    }}
                    maxLength={6}
                  />

                  <button
                    type="button"
                    onClick={handleVerifyEmail}
                  >
                    확인
                  </button>
                </div>
              </div>
            )}

            {emailVerified && (
              <div className="signup-email-verified">
                <CheckCircle size={15} />
                이메일 인증이 완료되었습니다.
              </div>
            )}
          </div>

          {/* 비밀번호 */}
          <div className="signup-field">
            <label htmlFor="signup-password">
              비밀번호
            </label>

            <div className="signup-input-wrap">
              <LockKeyhole size={18} />

              <input
                id="signup-password"
                type="password"
                placeholder="8자 이상 입력해 주세요."
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={8}
                autoComplete="new-password"
                required
              />
            </div>
          </div>

          {/* 비밀번호 확인 */}
          <div className="signup-field">
            <label htmlFor="signup-confirm-password">
              비밀번호 확인
            </label>

            <div className="signup-input-wrap">
              <ShieldCheck size={18} />

              <input
                id="signup-confirm-password"
                type="password"
                placeholder="비밀번호를 다시 입력해 주세요."
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(event.target.value)
                }
                autoComplete="new-password"
                required
              />
            </div>
          </div>

          {/* 안내 메시지 */}
          {error && (
            <div className="signup-message is-error" role="alert">
              {error}
            </div>
          )}

          {success && (
            <div className="signup-message is-success" role="status">
              {success}
            </div>
          )}

          {/* 가입 버튼 */}
          <button
            type="submit"
            className="signup-submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? '가입 처리 중...' : '회원가입'}
          </button>

          <p className="signup-test-notice">
            현재 이메일 인증은 화면 테스트용으로 제공되며
            실제 이메일은 발송되지 않습니다.
          </p>

        </form>

        {/* 로그인 이동 */}
        <div className="signup-login-link">
          이미 계정이 있으신가요?
          <Link to="/login">로그인</Link>
        </div>

      </div>
    </main>
  )
}

export default SignupPage
