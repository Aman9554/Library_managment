import React, { useState, useEffect } from 'react';
import useAuth from '../hooks/useAuth';
import api from '../services/api';
import '../styles/ReturnCollection.css';

const ReturnCollection = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('pending');
  const [pendingReturns, setPendingReturns] = useState([]);
  const [collectedReturns, setCollectedReturns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedReturn, setSelectedReturn] = useState(null);
  const [showCollectionForm, setShowCollectionForm] = useState(false);
  const [returnSummary, setReturnSummary] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    book_condition: 'good',
    damage_description: '',
    notes: '',
  });

  const [damageForm, setDamageForm] = useState({
    damage_type: 'torn_pages',
    severity: 'minor',
    description: '',
    damage_fine: 0,
  });

  const [showDamageForm, setShowDamageForm] = useState(false);

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchPendingReturns();
      fetchCollectedReturns();
      fetchReturnSummary();
    }
  }, [user]);

  const fetchPendingReturns = async () => {
    try {
      setLoading(true);
      const response = await api.get('/returns/pending');
      setPendingReturns(response.data.data || []);
    } catch (error) {
      console.error('Error fetching pending returns:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCollectedReturns = async () => {
    try {
      const response = await api.get('/returns/collected');
      setCollectedReturns(response.data.data || []);
    } catch (error) {
      console.error('Error fetching collected returns:', error);
    }
  };

  const fetchReturnSummary = async () => {
    try {
      const response = await api.get('/returns/dashboard/summary');
      setReturnSummary(response.data.data);
    } catch (error) {
      console.error('Error fetching return summary:', error);
    }
  };

  const handleCollectBook = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post('/returns/collect', {
        issue_id: selectedReturn.id,
        book_condition: formData.book_condition,
        damage_description: formData.damage_description,
        notes: formData.notes,
      });

      alert('✅ Book collected successfully!');
      setShowCollectionForm(false);
      setFormData({
        book_condition: 'good',
        damage_description: '',
        notes: '',
      });
      setSelectedReturn(null);
      fetchPendingReturns();
      fetchCollectedReturns();
      fetchReturnSummary();
    } catch (error) {
      alert('❌ Error collecting book: ' + error.response?.data?.message);
    }
  };

  const handleRecordDamage = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/returns/${selectedReturn.id}/damages`, damageForm);
      alert('✅ Damage recorded successfully!');
      setShowDamageForm(false);
      setDamageForm({
        damage_type: 'torn_pages',
        severity: 'minor',
        description: '',
        damage_fine: 0,
      });
      fetchPendingReturns();
    } catch (error) {
      alert('❌ Error recording damage: ' + error.response?.data?.message);
    }
  };

  const getDamageColor = (severity) => {
    switch (severity) {
      case 'minor':
        return '#FFD700';
      case 'moderate':
        return '#FF8C00';
      case 'severe':
        return '#FF4444';
      default:
        return '#666';
    }
  };

  const getConditionBadge = (condition) => {
    let color, icon;
    switch (condition) {
      case 'good':
        color = '#4CAF50';
        icon = '✓';
        break;
      case 'fair':
        color = '#FF9800';
        icon = '⚠';
        break;
      case 'damaged':
        color = '#F44336';
        icon = '✗';
        break;
      default:
        color = '#666';
        icon = '?';
    }
    return { color, icon };
  };

  if (user?.role !== 'admin') {
    return (
      <div className="return-collection-container">
        <div className="access-denied">
          <h2>⛔ Access Denied</h2>
          <p>Only librarians can access this section.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="return-collection-container">
      {/* Dashboard Summary */}
      {returnSummary && (
        <div className="return-summary">
          <div className="summary-card">
            <div className="summary-number">{returnSummary.pending_returns}</div>
            <div className="summary-label">Pending Returns</div>
            <div className="summary-icon">📚</div>
          </div>
          <div className="summary-card">
            <div className="summary-number">{returnSummary.collected_today}</div>
            <div className="summary-label">Collected Today</div>
            <div className="summary-icon">✓</div>
          </div>
          <div className="summary-card">
            <div className="summary-number">₹{returnSummary.fines_collected_today}</div>
            <div className="summary-label">Fines Collected</div>
            <div className="summary-icon">💰</div>
          </div>
          <div className="summary-card">
            <div className="summary-number">{returnSummary.damaged_books_today}</div>
            <div className="summary-label">Damaged Books</div>
            <div className="summary-icon">💔</div>
          </div>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="return-tabs">
        <button
          className={`tab-button ${activeTab === 'pending' ? 'active' : ''}`}
          onClick={() => setActiveTab('pending')}
        >
          📥 Pending Returns ({pendingReturns.length})
        </button>
        <button
          className={`tab-button ${activeTab === 'collected' ? 'active' : ''}`}
          onClick={() => setActiveTab('collected')}
        >
          ✅ Collected ({collectedReturns.length})
        </button>
      </div>

      {/* Pending Returns Tab */}
      {activeTab === 'pending' && (
        <div className="return-content">
          {loading ? (
            <p className="loading">Loading...</p>
          ) : pendingReturns.length === 0 ? (
            <div className="empty-state">
              <h3>🎉 All Clear!</h3>
              <p>No pending returns at the moment.</p>
            </div>
          ) : (
            <div className="returns-list">
              {pendingReturns.map((item) => (
                <div key={item.id} className="return-card">
                  <div className="return-header">
                    <div className="return-book-info">
                      <h3>{item.book_title}</h3>
                      <p className="book-author">by {item.author}</p>
                      <p className="student-name">👤 {item.student_name}</p>
                    </div>
                    <div className="return-dates">
                      <div className="date-item">
                        <span className="date-label">Issued:</span>
                        <span className="date-value">
                          {new Date(item.issue_date).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="date-item">
                        <span className="date-label">Due:</span>
                        <span className={`date-value ${item.is_overdue ? 'overdue' : ''}`}>
                          {new Date(item.return_date).toLocaleDateString()}
                          {item.is_overdue && (
                            <span className="overdue-badge">
                              ⚠ {Math.floor((new Date() - new Date(item.return_date)) / (1000 * 60 * 60 * 24))} days overdue
                            </span>
                          )}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="return-actions">
                    <button
                      className="btn-collect"
                      onClick={() => {
                        setSelectedReturn(item);
                        setShowCollectionForm(true);
                      }}
                    >
                      📖 Collect Book
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Collected Returns Tab */}
      {activeTab === 'collected' && (
        <div className="return-content">
          {collectedReturns.length === 0 ? (
            <div className="empty-state">
              <h3>No collected returns yet</h3>
              <p>Start collecting returned books to see them here.</p>
            </div>
          ) : (
            <div className="returns-list">
              {collectedReturns.map((item) => {
                const badge = getConditionBadge(item.book_condition);
                return (
                  <div key={item.id} className="return-card collected">
                    <div className="return-header">
                      <div className="return-book-info">
                        <h3>{item.book_title}</h3>
                        <p className="book-author">by {item.author}</p>
                        <p className="student-name">👤 {item.student_name}</p>
                      </div>
                      <div className="condition-badge" style={{ backgroundColor: badge.color }}>
                        <span className="condition-icon">{badge.icon}</span>
                        <span className="condition-text">{item.book_condition.toUpperCase()}</span>
                      </div>
                    </div>

                    <div className="return-details">
                      <div className="detail-row">
                        <span className="detail-label">Collected:</span>
                        <span className="detail-value">
                          {new Date(item.collection_date).toLocaleString()}
                        </span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label">Total Fine:</span>
                        <span className="detail-value fine">₹{item.total_fine}</span>
                      </div>
                      {item.damage_description && (
                        <div className="detail-row">
                          <span className="detail-label">Damage:</span>
                          <span className="detail-value">{item.damage_description}</span>
                        </div>
                      )}
                      {item.notes && (
                        <div className="detail-row">
                          <span className="detail-label">Notes:</span>
                          <span className="detail-value">{item.notes}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Collection Form Modal */}
      {showCollectionForm && selectedReturn && (
        <div className="modal-overlay" onClick={() => setShowCollectionForm(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>📖 Collect Book Return</h2>
              <button
                className="close-btn"
                onClick={() => setShowCollectionForm(false)}
              >
                ✕
              </button>
            </div>

            <div className="modal-body">
              <div className="book-info-section">
                <h3>{selectedReturn.book_title}</h3>
                <p>Student: {selectedReturn.student_name}</p>
                <p>Roll: {selectedReturn.student_roll}</p>
              </div>

              <form onSubmit={handleCollectBook}>
                {/* Book Condition */}
                <div className="form-group">
                  <label>📊 Book Condition *</label>
                  <div className="condition-options">
                    {['good', 'fair', 'damaged'].map((condition) => {
                      const badge = getConditionBadge(condition);
                      return (
                        <button
                          key={condition}
                          type="button"
                          className={`condition-btn ${
                            formData.book_condition === condition ? 'selected' : ''
                          }`}
                          style={
                            formData.book_condition === condition
                              ? { borderColor: badge.color, backgroundColor: badge.color + '20' }
                              : {}
                          }
                          onClick={() =>
                            setFormData({ ...formData, book_condition: condition })
                          }
                        >
                          <span style={{ color: badge.color }}>{badge.icon}</span>
                          <span>{condition.charAt(0).toUpperCase() + condition.slice(1)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Damage Description */}
                {formData.book_condition !== 'good' && (
                  <div className="form-group">
                    <label>🔍 Damage Description</label>
                    <textarea
                      value={formData.damage_description}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          damage_description: e.target.value,
                        })
                      }
                      placeholder="Describe any damages found (torn pages, broken spine, water damage, etc.)"
                      rows="4"
                    />
                  </div>
                )}

                {/* Notes */}
                <div className="form-group">
                  <label>📝 Additional Notes</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) =>
                      setFormData({ ...formData, notes: e.target.value })
                    }
                    placeholder="Any other observations..."
                    rows="3"
                  />
                </div>

                {/* Fine Estimate */}
                {formData.book_condition !== 'good' && (
                  <div className="fine-estimate">
                    <span>⚠️ Condition Fine:</span>
                    <span className="fine-amount">
                      ₹{formData.book_condition === 'fair' ? '50' : '150-200'}
                    </span>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="form-actions">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowCollectionForm(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    ✓ Collect & Record
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReturnCollection;
