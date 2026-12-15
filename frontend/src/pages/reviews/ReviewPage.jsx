
import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import {
  ArrowLeft,
  Star,
  ShoppingBag,
  Send,
  CheckCircle,
} from 'lucide-react'

import { useAuth } from '../../context/AuthContext.jsx'

import {
  getTransactionById,
} from '../../data/transactionStorage.js'

import {
  submitTransactionReview,
  hasReviewedTransaction,
} from '../../data/reviewStorage.js'

import './ReviewPage.css'

const reviewTags = [
  '친절해요',
  '응답이 빨라요',
  '시간 약속을 잘 지켜요',
  '설명과 상품이 일치해요',
  '거래가 원활해요',
  '배려심이 있어요',
  '매너가 좋아요',
  '약속을 잘 지켜요',
]

function isSameUser(a, b) {
  if (!a || !b) return false

  if (
    a.id &&
    b.id &&
    String(a.id) === String(b.id)
  ) {
    return true
  }

  return Boolean(
    a.email &&
    b.email &&
    a.email.toLowerCase() === b.email.toLowerCase()
  )
}

function ReviewPage() {
  const { transactionId } = useParams()
  const navigate = useNavigate()
  const { user, isLoggedIn } = useAuth()

  const [transaction] = useState(() =>
    getTransactionById(transactionId)
  )

  const [rating, setRating] = useState(5)
  const [selectedTags, setSelectedTags] = useState([])
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!isLoggedIn || !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: {
            pathname: `/transactions/${transactionId}/review`,
          },
        }}
      />
    )
  }

  if (!transaction || transaction.status !== 'completed') {
    return (
      <main className="review-page">
        <div className="review-empty">
          <ShoppingBag size={42} />
          <h2>거래 내역을 찾을 수 없습니다.</h2>
          <p>완료된 거래 내역만 평가할 수 있습니다.</p>
          <Link to="/mypage">마이페이지로 돌아가기</Link>
        </div>
      </main>
    )
  }

  const seller = {
    id: transaction.sellerId,
    email: transaction.sellerEmail,
    name: transaction.sellerName,
  }

  const buyer = {
    id: transaction.buyerId,
    email: transaction.buyerEmail,
    name: transaction.buyerName,
  }

  const isSeller = isSameUser(seller, user)
  const isBuyer = isSameUser(buyer, user)
  const isParticipant = isSeller || isBuyer

  if (!isParticipant) {
    return (
      <main className="review-page">
        <div className="review-empty">
          <ShoppingBag size={42} />
          <h2>평가 권한이 없습니다.</h2>
          <p>해당 거래의 판매자와 구매자만 평가할 수 있습니다.</p>
          <Link to="/mypage">마이페이지로 돌아가기</Link>
        </div>
      </main>
    )
  }

  const alreadyReviewed = hasReviewedTransaction(transaction, user)

  if (alreadyReviewed) {
    return (
      <main className="review-page">
        <div className="review-empty">
          <CheckCircle size={42} />
          <h2>이미 평가를 완료했습니다.</h2>
          <p>하나의 거래에는 한 번만 평가를 작성할 수 있습니다.</p>
          <Link to="/mypage#my-transactions">
            거래 내역으로 돌아가기
          </Link>
        </div>
      </main>
    )
  }

  const targetUser = isSeller ? buyer : seller
  const roleText = isSeller ? '구매자' : '판매자'

  function handleTagToggle(tag) {
    setSelectedTags((previous) =>
      previous.includes(tag)
        ? previous.filter((item) => item !== tag)
        : [...previous, tag]
    )
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (isSubmitting) return

    if (selectedTags.length === 0 && !comment.trim()) {
      setError('매너 평가 항목이나 후기를 하나 이상 작성해 주세요.')
      return
    }

    try {
      setIsSubmitting(true)
      setError('')

      submitTransactionReview(
        transaction.id,
        user,
        {
          rating,
          tags: selectedTags,
          comment,
        }
      )

      alert('거래 평가가 등록되었습니다.')
      navigate('/mypage#my-transactions', { replace: true })
    } catch (submitError) {
      setError(submitError.message)
      setIsSubmitting(false)
    }
  }

  return (
    <main className="review-page">
      <Link
        to="/mypage#my-transactions"
        className="review-back"
      >
        <ArrowLeft size={17} />
        거래 내역으로 돌아가기
      </Link>

      <section className="review-container">
        <header className="review-header">
          <span>TRANSACTION REVIEW</span>
          <h1>거래 후기 작성</h1>
          <p>
            거래 상대방에게 따뜻한 평가를 남겨 주세요.
          </p>
        </header>

        {/* 거래 정보 */}
        <section className="review-transaction">
          <div className="review-transaction-icon">
            <ShoppingBag size={24} />
          </div>

          <div>
            <span>거래 상품</span>
            <strong>{transaction.bookTitle}</strong>
            <p>
              {Number(transaction.bookPrice || 0).toLocaleString('ko-KR')}원
            </p>
          </div>
        </section>

        {/* 평가 대상 */}
        <section className="review-target">
          <span>{roleText}에게 평가 남기기</span>
          <strong>{targetUser.name || roleText}</strong>
        </section>

        <form onSubmit={handleSubmit}>
          {/* 별점 */}
          <section className="review-rating-section">
            <h2>거래는 어떠셨나요?</h2>
            <p>상대방과의 거래 경험을 별점으로 평가해 주세요.</p>

            <div className="review-stars">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  type="button"
                  key={value}
                  onClick={() => setRating(value)}
                  aria-label={`${value}점`}
                  aria-pressed={rating === value}
                  className={value <= rating ? 'is-selected' : ''}
                >
                  <Star
                    size={35}
                    fill={value <= rating ? 'currentColor' : 'none'}
                  />
                </button>
              ))}
            </div>

            <strong className="review-rating-label">
              {rating}점
              {' · '}
              {rating === 5
                ? '최고예요'
                : rating === 4
                  ? '좋아요'
                  : rating === 3
                    ? '보통이에요'
                    : rating === 2
                      ? '아쉬워요'
                      : '별로예요'}
            </strong>
          </section>

          <div className="review-divider" />

          {/* 매너 평가 태그 */}
          <section className="review-tags-section">
            <h2>어떤 점이 좋았나요?</h2>
            <p>해당하는 항목을 모두 선택해 주세요.</p>

            <div className="review-tag-list">
              {reviewTags.map((tag) => (
                <button
                  type="button"
                  key={tag}
                  className={
                    selectedTags.includes(tag)
                      ? 'review-tag is-selected'
                      : 'review-tag'
                  }
                  onClick={() => handleTagToggle(tag)}
                  aria-pressed={selectedTags.includes(tag)}
                >
                  {selectedTags.includes(tag) && (
                    <CheckCircle size={14} />
                  )}
                  {tag}
                </button>
              ))}
            </div>
          </section>

          <div className="review-divider" />

          {/* 자유 후기 */}
          <section className="review-comment-section">
            <h2>상세 후기</h2>
            <p>
              상대방에게 전하고 싶은 이야기를 남겨 주세요.
            </p>

            <textarea
              value={comment}
              onChange={(event) => {
                setComment(event.target.value.slice(0, 500))
              }}
              placeholder="거래하면서 느꼈던 점을 자유롭게 작성해 주세요."
              maxLength={500}
              rows={5}
            />

            <span className="review-character-count">
              {comment.length}/500
            </span>
          </section>

          {error && (
            <p className="review-error" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="review-submit-button"
            disabled={isSubmitting}
          >
            <Send size={17} />
            {isSubmitting ? '등록 중...' : '평가 등록하기'}
          </button>
        </form>

        <p className="review-notice">
          등록한 평가는 테스트용 서비스에서 수정하거나 삭제할 수 없습니다.
          실제 서비스에서는 서버에서 평가 권한과 중복 여부를 검증해야 합니다.
        </p>
      </section>
    </main>
  )
}

export default ReviewPage
