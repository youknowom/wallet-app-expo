// // react custom hook file

// import { useCallback, useState } from "react";
// import { Alert } from "react-native";
// import { API_URL } from "../constants/api";

// // const API_URL = "https://wallet-api-cxqp.onrender.com/api";
// // const API_URL = "http://localhost:5001/api";

// export const useTransactions = (userId) => {
//   const [transactions, setTransactions] = useState([]);
//   const [summary, setSummary] = useState({
//     balance: 0,
//     income: 0,
//     expenses: 0,
//   });
//   const [isLoading, setIsLoading] = useState(true);

//   // useCallback is used for performance reasons, it will memoize the function
//   const fetchTransactions = useCallback(async () => {
//     try {
//       const response = await fetch(`${API_URL}/transactions/${userId}`);
//       const data = await response.json();
//       setTransactions(data);
//     } catch (error) {
//       console.error("Error fetching transactions:", error);
//     }
//   }, [userId]);

//   const fetchSummary = useCallback(async () => {
//     try {
//       const response = await fetch(`${API_URL}/transactions/summary/${userId}`);
//       const data = await response.json();
//       setSummary(data);
//     } catch (error) {
//       console.error("Error fetching summary:", error);
//     }
//   }, [userId]);

//   const loadData = useCallback(async () => {
//     if (!userId) return;

//     setIsLoading(true);
//     try {
//       // can be run in parallel
//       await Promise.all([fetchTransactions(), fetchSummary()]);
//     } catch (error) {
//       console.error("Error loading data:", error);
//     } finally {
//       setIsLoading(false);
//     }
//   }, [fetchTransactions, fetchSummary, userId]);

//   const deleteTransaction = async (id) => {
//     try {
//       const response = await fetch(`${API_URL}/transactions/${id}`, { method: "DELETE" });
//       if (!response.ok) throw new Error("Failed to delete transaction");

//       // Refresh data after deletion
//       loadData();
//       Alert.alert("Success", "Transaction deleted successfully");
//     } catch (error) {
//       console.error("Error deleting transaction:", error);
//       Alert.alert("Error", error.message);
//     }
//   };

//   return { transactions, summary, isLoading, loadData, deleteTransaction };
// };
import { useCallback, useState } from "react";
import { useAuth } from "@clerk/clerk-expo";

const API_URL = "http://localhost:5001/api"; // change to your backend URL

export const useTransactions = (userId) => {
  const { getToken } = useAuth(); // get Clerk token method
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState({
    balance: 0,
    income: 0,
    expenses: 0,
  });
  const [isLoading, setIsLoading] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const token = await getToken(); // ✅ fetch token from Clerk

      // Fetch transactions
      const res = await fetch(`${API_URL}/transactions/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`, // ✅ send token
        },
      });
      const data = await res.json();
      setTransactions(data);

      // Fetch summary
      const res2 = await fetch(`${API_URL}/transactions/summary/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const summaryData = await res2.json();
      setSummary(summaryData);
    } catch (err) {
      console.error("Error fetching data:", err);
    }
    setIsLoading(false);
  }, [userId, getToken]);

  const deleteTransaction = async (id) => {
    try {
      const token = await getToken();
      await fetch(`${API_URL}/transactions/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      loadData();
    } catch (err) {
      console.error("Error deleting transaction:", err);
    }
  };

  return { transactions, summary, isLoading, loadData, deleteTransaction };
};
