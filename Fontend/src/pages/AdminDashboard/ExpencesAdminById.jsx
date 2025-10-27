import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import BASE_URL from '../../BaseUrl/baseUrl';
import { 
  getExpenseId, 
  getExpenseUserName, 
  getExpenseCategory, 
  getExpenseAmount, 
  getExpenseDescription, 
  getExpenseStatus, 
  getExpenseDate, 
  getExpenseBill,
  getTravelDetails,
  getTotalDistance,
  getRatePerKm,
  getDailyAllowanceType
} from '../../utils/expenseUtils';

const ExpencesAdminById = () => {
  const { expenseId: userId } = useParams();
  const [expenses, setExpenses] = useState([]);
  const [loadingAction, setLoadingAction] = useState({});
  const [visibleBills, setVisibleBills] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${BASE_URL}/api/expenses?userId=${userId}`)
      .then(response => {
        if (!response.ok) {
          throw new Error(`Expenses not found (status: ${response.status})`);
        }
        return response.json();
      })
      .then(data => setExpenses(data))
      .catch(error => console.error('Error fetching expenses:', error));
  }, [userId]);

  const handleApprove = async (id) => {
    setLoadingAction(prev => ({ ...prev, [id]: 'approve' }));
    try {
      const response = await fetch(`${BASE_URL}/api/expenses/${id}/approve`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      if (!response.ok) throw new Error('Failed to approve expense');
      const updatedExpense = await response.json();
      setExpenses(prev =>
        prev.map(exp => (getExpenseId(exp) === getExpenseId(updatedExpense) ? updatedExpense : exp))
      );
    } catch (err) {
      console.error(err);
    } finally {
      setTimeout(() => setLoadingAction(prev => ({ ...prev, [id]: null })), 500);
    }
  };

  const handleReject = async (id) => {
    setLoadingAction(prev => ({ ...prev, [id]: 'reject' }));
    try {
      const response = await fetch(`${BASE_URL}/api/expenses/${id}/reject`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      if (!response.ok) throw new Error('Failed to reject expense');
      const updatedExpense = await response.json();
      setExpenses(prev =>
        prev.map(exp => (getExpenseId(exp) === getExpenseId(updatedExpense) ? updatedExpense : exp))
      );
    } catch (err) {
      console.error(err);
    } finally {
      setTimeout(() => setLoadingAction(prev => ({ ...prev, [id]: null })), 500);
    }
  };

  const toggleBillVisibility = (id) => {
    setVisibleBills(prev => ({ ...prev, [id]: !prev[id] }));
  };

  if (expenses.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-600 text-lg animate-pulse">Loading expense details...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <span className="text-indigo-600">💰</span> Expense Requests
          </h1>
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors flex items-center gap-2"
          >
            <span>←</span> Back
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {expenses.map(expense => {
            const expenseId = getExpenseId(expense);
            const userName = getExpenseUserName(expense);
            const category = getExpenseCategory(expense);
            const amount = getExpenseAmount(expense);
            const description = getExpenseDescription(expense);
            const status = getExpenseStatus(expense);
            const date = getExpenseDate(expense);
            const bill = getExpenseBill(expense);
            const travelDetails = getTravelDetails(expense);
            const totalDistance = getTotalDistance(expense);
            const ratePerKm = getRatePerKm(expense);
            const dailyAllowanceType = getDailyAllowanceType(expense);

            return (
              <div
                key={expenseId}
                className="bg-white rounded-xl shadow-md p-5 border border-gray-100 transition-all duration-300 hover:shadow-lg"
              >
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">
                    <span className="font-semibold">User:</span> {userName}
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-semibold">Category:</span> {category}
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-semibold">Amount:</span> ₹{amount}
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-semibold">Description:</span> {description || 'N/A'}
                  </p>
                  {category === 'daily' && dailyAllowanceType && (
                    <p className="text-sm text-gray-600">
                      <span className="font-semibold">Allowance Type:</span>{' '}
                      {dailyAllowanceType === 'headoffice' ? 'Head Office (₹150)' : 'Outside Head Office (₹175)'}
                    </p>
                  )}
                  {category === 'travel' && travelDetails && travelDetails.length > 0 && (
                    <div className="text-sm text-gray-600">
                      <span className="font-semibold">Travel Details:</span>
                      <ul className="ml-4 list-disc">
                        {travelDetails.map((leg, idx) => (
                          <li key={idx}>
                            {leg.from} to {leg.to}: {leg.km} km
                          </li>
                        ))}
                      </ul>
                      <p className="mt-1">
                        <span className="font-semibold">Total Distance:</span> {totalDistance} km
                      </p>
                      <p>
                        <span className="font-semibold">Rate per Km:</span> ₹{ratePerKm}
                      </p>
                    </div>
                  )}
                  <p className="text-sm">
                    <span className="font-semibold">Status:</span>{' '}
                    <span
                      className={`inline-block px-2 py-1 rounded-full text-xs ${
                        status === 'approved'
                          ? 'bg-green-100 text-green-800'
                          : status === 'rejected'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {status}
                    </span>
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-semibold">Date:</span>{' '}
                    {new Date(date).toLocaleDateString()}
                  </p>
                </div>

                {bill && (
                  <div className="mt-4">
                    <button
                      onClick={() => toggleBillVisibility(expenseId)}
                      className="text-indigo-600 hover:text-indigo-800 text-sm font-semibold transition-colors"
                    >
                      {visibleBills[expenseId] ? 'Hide Bill' : 'View Bill'}
                    </button>
                    {visibleBills[expenseId] && (
                      <div className="mt-2 animate-fadeIn">
                        <img
                          src={bill}
                          alt="Expense Bill"
                          className="max-w-full h-auto rounded-lg border border-gray-200"
                        />
                      </div>
                    )}
                  </div>
                )}

                <div className="mt-4 flex gap-3">
                  <button
                    onClick={() => handleApprove(expenseId)}
                    disabled={loadingAction[expenseId] || status !== 'pending'}
                    className={`flex-1 px-4 py-2 rounded-lg text-white text-sm font-medium transition-all ${
                      loadingAction[expenseId] === 'approve'
                        ? 'bg-green-400 animate-pulse'
                       : 'bg-green-600 hover:bg-green-700'
                    } ${status !== 'pending' ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {loadingAction[expenseId] === 'approve' ? 'Approving...' : 'Approve'}
                  </button>
                  <button
                    onClick={() => handleReject(expenseId)}
                    disabled={loadingAction[expenseId] || status !== 'pending'}
                    className={`flex-1 px-4 py-2 rounded-lg text-white text-sm font-medium transition-all ${
                      loadingAction[expenseId] === 'reject'
                        ? 'bg-red-400 animate-pulse'
                        : 'bg-red-600 hover:bg-red-700'
                    } ${status !== 'pending' ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {loadingAction[expenseId] === 'reject' ? 'Rejecting...' : 'Reject'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ExpencesAdminById;