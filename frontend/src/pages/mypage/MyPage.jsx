
import { Link, Navigate } from 'react-router'
import {
  UserRound,
  BookOpen,
  FolderKanban,
  Heart,
  ClipboardList,
  GraduationCap,
  ChevronRight,
  CalendarDays,
  ShoppingBag,
  Star,
  ArrowDownLeft,
  ArrowUpRight,
  Thermometer,
  MessageCircle,
} from 'lucide-react'

import { useAuth } from '../../context/AuthContext.jsx'

import { getBooks } from '../../data/bookStorage.js'
import { getProjects } from '../../data/projectStorage.js'
import { getFavoriteBookIds } from '../../data/favorites.js'
import { getApplications } from '../../data/projectApplicationStorage.js'
import { getTransactionsForUser } from '../../data/transactionStorage.js'

import {
  getMannerSummary,
  getReceivedReviews,
} from '../../data/reviewStorage.js'

import './MyPage.css'

function MyPage() {
  const { user, isLoggedIn } = useAuth()

  // 로그인하지 않은 사용자는 로그인 페이지로 이동
  if (!isLoggedIn || !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: { pathname: '/mypage' } }}
      />
    )
  }

  // 전체 데이터 불러오기
  const books = getBooks()
  const projects = getProjects()
  const applications = getApplications()
  const favoriteIds = getFavoriteBookIds().map(String)
  const transactions = getTransactionsForUser(user)

  // 매너 온도 및 받은 후기
  const mannerSummary = getMannerSummary(user)
  const receivedReviews = getReceivedReviews(user)

  const userEmail = user.email.toLowerCase()
  const userId = String(user.id)

  // 내가 등록한 중고책
  const myBooks = books.filter(
    (book) =>
      String(book.sellerId) === userId ||
      book.sellerEmail?.toLowerCase() === userEmail
  )

  // 내가 작성한 프로젝트
  const myProjects = projects.filter(
    (project) =>
      String(project.authorId) === userId ||
      project.authorEmail?.toLowerCase() === userEmail
  )

  // 관심 도서
  const myFavorites = books.filter(
    (book) => favoriteIds.includes(String(book.id))
  )

  // 내가 신청한 프로젝트
  const myApplications = applications
    .filter(
      (application) =>
        String(application.applicantId) === userId ||
        application.applicantEmail?.toLowerCase() === userEmail
    )
    .sort(
      (a, b) => (b.createdOrder || 0) - (a.createdOrder || 0)
    )

  // 신청한 프로젝트 정보 조회
  function getApplicationProject(projectId) {
    return projects.find(
      (project) => String(project.id) === String(projectId)
    )
  }

  // 현재 사용자가 판매자인지 확인
  function isSeller(transaction) {
    return (
      (
        transaction.sellerId &&
        String(transaction.sellerId) === userId
      ) ||
      transaction.sellerEmail?.toLowerCase() === userEmail
    )
  }

  // 거래 상대방 이름
  function getTransactionPartner(transaction) {
    return isSeller(transaction)
      ? transaction.buyerName || '구매자'
      : transaction.sellerName || '판매자'
  }

  // 나의 평가 작성 여부
  function hasMyReview(transaction) {
    return isSeller(transaction)
      ? Boolean(transaction.sellerReview)
      : Boolean(transaction.buyerReview)
  }

  // 거래 날짜 표시
  function formatTransactionDate(dateValue) {
    if (!dateValue) return '날짜 정보 없음'

    const date = new Date(dateValue)

    if (Number.isNaN(date.getTime())) {
      return '날짜 정보 없음'
    }

    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  // 후기 날짜 표시
  function formatReviewDate(dateValue) {
    if (!dateValue) return '날짜 정보 없음'

    const date = new Date(dateValue)

    if (Number.isNaN(date.getTime())) {
      return '날짜 정보 없음'
    }

    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  // 가격 표시
  function formatPrice(price) {
    return `${Number(price || 0).toLocaleString('ko-KR')}원`
  }

  // 상태별 스타일
  function getStatusClass(status) {
    if (status === '승인') return 'is-approved'
    if (status === '거절') return 'is-rejected'
    return 'is-pending'
  }

  return (
    <main className="mypage">
      <div className="mypage-container">

        {/* 페이지 제목 */}
        <header className="mypage-header">
          <span>MY CAMPUSCONNECT</span>
          <h1>마이페이지</h1>
          <p>
            나의 활동과 정보를 한곳에서 관리할 수 있습니다.
          </p>
        </header>

        {/* 프로필 */}
        <section className="mypage-profile">
          <div className="mypage-profile-avatar">
            <UserRound size={35} />
          </div>

          <div className="mypage-profile-info">
            <div className="mypage-profile-name">
              <h2>{user.name}</h2>
              <span>
                {user.emailVerified ? '이메일 인증 완료' : '인증 정보 없음'}
              </span>
            </div>

            <p>
              <GraduationCap size={15} />
              {user.department}
            </p>

            <p>
              <UserRound size={15} />
              {user.email}
            </p>
          </div>
        </section>

        {/* 매너 온도 */}
        <section className="mypage-manner-card" id="my-manner">
          <div className="mypage-manner-top">
            <div className="mypage-manner-icon">
              <Thermometer size={25} />
            </div>

            <div className="mypage-manner-info">
              <span>MY MANNER TEMPERATURE</span>
              <h2>나의 매너 온도</h2>
              <p>
                거래 상대방이 남긴 평가를 바탕으로 계산됩니다.
              </p>
            </div>

            <div className="mypage-manner-value">
              <strong>{mannerSummary.temperature.toFixed(1)}°C</strong>
              <span>{mannerSummary.reviewCount}개의 평가</span>
            </div>
          </div>

          <div className="mypage-manner-meter">
            <div
              className="mypage-manner-meter-fill"
              style={{
                width: `${mannerSummary.temperature}%`,
              }}
            />
          </div>

          <div className="mypage-manner-footer">
            <span>0°C</span>
            <span>
              평균 평점{' '}
              {mannerSummary.averageRating
                ? `${mannerSummary.averageRating} / 5.0`
                : '평가 없음'}
            </span>
            <span>100°C</span>
          </div>
        </section>

        {/* 활동 통계 */}
        <section className="mypage-stats">

          <Link to="/mypage#my-books" className="mypage-stat">
            <BookOpen size={21} />
            <span>등록한 중고책</span>
            <strong>{myBooks.length}</strong>
          </Link>

          <Link to="/mypage#my-projects" className="mypage-stat">
            <FolderKanban size={21} />
            <span>작성한 프로젝트</span>
            <strong>{myProjects.length}</strong>
          </Link>

          <Link to="/mypage#my-favorites" className="mypage-stat">
            <Heart size={21} />
            <span>관심 도서</span>
            <strong>{myFavorites.length}</strong>
          </Link>

          <Link to="/mypage#my-applications" className="mypage-stat">
            <ClipboardList size={21} />
            <span>프로젝트 신청</span>
            <strong>{myApplications.length}</strong>
          </Link>

          <Link to="/mypage#my-transactions" className="mypage-stat">
            <ShoppingBag size={21} />
            <span>거래 내역</span>
            <strong>{transactions.length}</strong>
          </Link>

          <Link to="/mypage#my-reviews" className="mypage-stat">
            <Star size={21} />
            <span>받은 평가</span>
            <strong>{receivedReviews.length}</strong>
          </Link>

        </section>

        {/* 내가 등록한 중고책 */}
        <section className="mypage-section" id="my-books">
          <div className="mypage-section-heading">
            <div>
              <h2>내가 등록한 중고책</h2>
              <p>판매 중인 도서와 판매 내역을 확인할 수 있습니다.</p>
            </div>

            <Link to="/books" className="mypage-more">
              중고책 보기
              <ChevronRight size={16} />
            </Link>
          </div>

          {myBooks.length === 0 ? (
            <div className="mypage-empty">
              <BookOpen size={28} />
              <strong>등록한 중고책이 없습니다.</strong>
              <p>
                필요 없는 교재를 등록하고 다른 학생들과 거래해 보세요.
              </p>

              <Link to="/books/new">
                중고책 등록하기
              </Link>
            </div>
          ) : (
            <div className="mypage-item-list">
              {myBooks.map((book) => (
                <Link
                  to={`/books/${book.id}`}
                  className="mypage-item"
                  key={book.id}
                >
                  <div className="mypage-item-icon">
                    {book.imageUrl ? (
                      <img src={book.imageUrl} alt={book.title} />
                    ) : (
                      <BookOpen size={23} />
                    )}
                  </div>

                  <div className="mypage-item-info">
                    <strong>{book.title}</strong>
                    <span>{book.department}</span>
                  </div>

                  <div className="mypage-item-right">
                    <strong>{formatPrice(book.price)}</strong>
                    <span>{book.status}</span>
                  </div>

                  <ChevronRight size={17} />
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* 거래 내역 */}
        <section className="mypage-section" id="my-transactions">
          <div className="mypage-section-heading">
            <div>
              <h2>내 거래 내역</h2>
              <p>
                내가 판매하거나 구매한 중고책 거래를 확인할 수 있습니다.
              </p>
            </div>

            <span className="mypage-transaction-count">
              총 {transactions.length}건
            </span>
          </div>

          {transactions.length === 0 ? (
            <div className="mypage-empty">
              <ShoppingBag size={28} />
              <strong>아직 거래 내역이 없습니다.</strong>
              <p>
                중고책 거래가 완료되면 이곳에서 내역과 평가 상태를 확인할 수 있습니다.
              </p>

              <Link to="/books">
                중고책 둘러보기
              </Link>
            </div>
          ) : (
            <div className="mypage-item-list">
              {transactions.map((transaction) => {
                const seller = isSeller(transaction)
                const reviewed = hasMyReview(transaction)

                return (
                  <article
                    className="mypage-transaction-item"
                    key={transaction.id}
                  >
                    <div className="mypage-transaction-icon">
                      {seller ? (
                        <ArrowUpRight size={23} />
                      ) : (
                        <ArrowDownLeft size={23} />
                      )}
                    </div>

                    <div className="mypage-transaction-info">
                      <div className="mypage-transaction-title">
                        <strong>{transaction.bookTitle}</strong>

                        <span
                          className={
                            seller
                              ? 'mypage-transaction-seller'
                              : 'mypage-transaction-buyer'
                          }
                        >
                          {seller ? '판매' : '구매'}
                        </span>
                      </div>

                      <span>
                        거래 상대방: {getTransactionPartner(transaction)}
                      </span>

                      <span>
                        <CalendarDays size={13} />
                        {formatTransactionDate(transaction.completedAt)}
                      </span>
                    </div>

                    <div className="mypage-transaction-right">
                      <strong>{formatPrice(transaction.bookPrice)}</strong>

                      <span className="mypage-transaction-completed">
                        거래 완료
                      </span>

                      {reviewed ? (
                        <span className="mypage-review-completed">
                          <Star size={13} />
                          평가 완료
                        </span>
                      ) : (
                        <Link
                          to={`/transactions/${transaction.id}/review`}
                          className="mypage-review-write"
                        >
                          <Star size={13} />
                          평가 작성
                        </Link>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>

        {/* 받은 거래 후기 */}
        <section className="mypage-section" id="my-reviews">
          <div className="mypage-section-heading">
            <div>
              <h2>받은 거래 후기</h2>
              <p>
                다른 사용자들이 나에게 남긴 평가입니다.
              </p>
            </div>

            <span className="mypage-transaction-count">
              총 {receivedReviews.length}건
            </span>
          </div>

          {receivedReviews.length === 0 ? (
            <div className="mypage-empty">
              <MessageCircle size={28} />
              <strong>아직 받은 거래 후기가 없습니다.</strong>
              <p>
                거래를 완료하고 상대방에게 평가를 받아 보세요.
              </p>
            </div>
          ) : (
            <div className="mypage-review-list">
              {receivedReviews.map((review) => (
                <article
                  className="mypage-review-card"
                  key={review.id}
                >
                  <div className="mypage-review-header">
                    <div>
                      <strong>{review.reviewerName || '사용자'}</strong>
                      <span>{review.bookTitle}</span>
                    </div>

                    <div className="mypage-review-rating">
                      ★ {review.rating}.0
                    </div>
                  </div>

                  {review.tags?.length > 0 && (
                    <div className="mypage-review-tags">
                      {review.tags.map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                  )}

                  {review.comment && (
                    <p className="mypage-review-comment">
                      {review.comment}
                    </p>
                  )}

                  <time>
                    {formatReviewDate(review.createdAt)}
                  </time>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* 내가 작성한 프로젝트 */}
        <section className="mypage-section" id="my-projects">
          <div className="mypage-section-heading">
            <div>
              <h2>내가 작성한 프로젝트</h2>
              <p>
                모집 중인 프로젝트와 모집 현황을 확인할 수 있습니다.
              </p>
            </div>

            <Link to="/projects" className="mypage-more">
              프로젝트 보기
              <ChevronRight size={16} />
            </Link>
          </div>

          {myProjects.length === 0 ? (
            <div className="mypage-empty">
              <FolderKanban size={28} />
              <strong>작성한 프로젝트가 없습니다.</strong>
              <p>
                함께할 팀원을 모집하고 새로운 프로젝트를 시작해 보세요.
              </p>

              <Link to="/projects/new">
                프로젝트 등록하기
              </Link>
            </div>
          ) : (
            <div className="mypage-item-list">
              {myProjects.map((project) => (
                <Link
                  to={`/projects/${project.id}`}
                  className="mypage-item"
                  key={project.id}
                >
                  <div className="mypage-item-icon">
                    <FolderKanban size={23} />
                  </div>

                  <div className="mypage-item-info">
                    <strong>{project.title}</strong>
                    <span>{project.category}</span>
                  </div>

                  <div className="mypage-item-right">
                    <strong>
                      {project.currentMembers || 0}/
                      {project.maxMembers || 0}명
                    </strong>
                    <span>{project.status}</span>
                  </div>

                  <ChevronRight size={17} />
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* 관심 도서 */}
        <section className="mypage-section" id="my-favorites">
          <div className="mypage-section-heading">
            <div>
              <h2>관심 도서</h2>
              <p>즐겨찾기에 등록한 중고책입니다.</p>
            </div>

            <Link to="/books" className="mypage-more">
              도서 둘러보기
              <ChevronRight size={16} />
            </Link>
          </div>

          {myFavorites.length === 0 ? (
            <div className="mypage-empty">
              <Heart size={28} />
              <strong>관심 도서가 없습니다.</strong>
              <p>
                마음에 드는 도서를 즐겨찾기에 추가해 보세요.
              </p>

              <Link to="/books">
                중고책 둘러보기
              </Link>
            </div>
          ) : (
            <div className="mypage-item-list">
              {myFavorites.map((book) => (
                <Link
                  to={`/books/${book.id}`}
                  className="mypage-item"
                  key={book.id}
                >
                  <div className="mypage-item-icon">
                    {book.imageUrl ? (
                      <img src={book.imageUrl} alt={book.title} />
                    ) : (
                      <Heart size={23} />
                    )}
                  </div>

                  <div className="mypage-item-info">
                    <strong>{book.title}</strong>
                    <span>{book.department}</span>
                  </div>

                  <div className="mypage-item-right">
                    <strong>{formatPrice(book.price)}</strong>
                    <span>{book.status}</span>
                  </div>

                  <ChevronRight size={17} />
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* 프로젝트 신청 내역 */}
        <section className="mypage-section" id="my-applications">
          <div className="mypage-section-heading">
            <div>
              <h2>프로젝트 신청 내역</h2>
              <p>
                내가 신청한 프로젝트의 승인 상태를 확인할 수 있습니다.
              </p>
            </div>

            <Link to="/projects" className="mypage-more">
              프로젝트 보기
              <ChevronRight size={16} />
            </Link>
          </div>

          {myApplications.length === 0 ? (
            <div className="mypage-empty">
              <ClipboardList size={28} />
              <strong>프로젝트 신청 내역이 없습니다.</strong>
              <p>
                관심 있는 프로젝트에 참여 신청을 해보세요.
              </p>

              <Link to="/projects">
                프로젝트 둘러보기
              </Link>
            </div>
          ) : (
            <div className="mypage-item-list">
              {myApplications.map((application) => {
                const project = getApplicationProject(application.projectId)

                return (
                  <Link
                    to={`/projects/${application.projectId}`}
                    className="mypage-application-item"
                    key={application.id}
                  >
                    <div className="mypage-application-info">
                      <strong>
                        {project?.title || '삭제된 프로젝트'}
                      </strong>

                      <span>
                        <CalendarDays size={13} />
                        {application.createdAt || '신청일 정보 없음'}
                      </span>

                      <span>
                        지원 역할: {application.roleName}
                      </span>
                    </div>

                    <span
                      className={`mypage-application-status ${getStatusClass(application.status)}`}
                    >
                      {application.status}
                    </span>
                  </Link>
                )
              })}
            </div>
          )}
        </section>

        {/* 안내 */}
        <p className="mypage-notice">
          현재 마이페이지와 매너 온도는 브라우저에 저장된 테스트 데이터를 기반으로 동작합니다.
          실제 서비스에서는 서버와 데이터베이스를 연동할 예정입니다.
        </p>

      </div>
    </main>
  )
}

export default MyPage
