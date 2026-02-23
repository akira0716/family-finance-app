import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { supabase } from "~/lib/supabase";
import {
    Utensils,
    ShoppingBag,
    Ticket,
    Home,
    MoreHorizontal,
    CreditCard,
    Wallet,
    Trash2,
    CheckCircle2,
    AlertCircle,
    Plus,
    History,
    X,
    ChevronRight
} from "lucide-react";

interface Category {
    id: string;
    name: string;
    icon: string;
}

interface Transaction {
    id: string;
    amount: number;
    category_id: string;
    payment_method: string;
    date: string;
    memo: string | null;
    categories: {
        name: string;
        icon: string;
    };
}

const ICON_MAP: Record<string, any> = {
    Utensils: Utensils,
    ShoppingBag: ShoppingBag,
    Ticket: Ticket,
    Home: Home,
    MoreHorizontal: MoreHorizontal,
};

export default function MobileAdd() {
    const [amount, setAmount] = useState<string>("0");
    const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
    const [paymentMethod, setPaymentMethod] = useState<string>("楽天Pay");
    const [categories, setCategories] = useState<Category[]>([]);
    const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
    const [totalSpending, setTotalSpending] = useState<number>(0);
    const [budget, setBudget] = useState<number>(100000); // デフォルト予算
    const [loading, setLoading] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);
    const [user, setUser] = useState<any>(null);
    const navigate = useNavigate();

    useEffect(() => {
        const checkUser = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) {
                navigate("/login");
                return;
            }
            setUser(session.user);
            fetchData(session.user.id);
        };
        checkUser();
    }, []);

    const fetchData = async (userId: string) => {
        // カテゴリ取得
        const { data: catData } = await supabase.from("categories").select("*");
        if (catData) {
            setCategories(catData);
            if (catData.length > 0) setSelectedCategoryId(catData[0].id);
        }

        // 直近の取引取得
        const { data: transData } = await supabase
            .from("transactions")
            .select(`
        *,
        categories(name, icon)
      `)
            .eq("user_id", userId)
            .order("date", { ascending: false })
            .limit(10);

        if (transData) setRecentTransactions(transData as any);

        // 月間合計支出取得
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);

        const { data: sumData } = await supabase
            .from("transactions")
            .select("amount")
            .eq("user_id", userId)
            .gte("date", startOfMonth.toISOString());

        if (sumData) {
            const total = sumData.reduce((acc, curr) => acc + curr.amount, 0);
            setTotalSpending(total);
        }
    };

    const handleKeyPress = (key: string) => {
        if (key === "C") {
            setAmount("0");
        } else if (key === "back") {
            setAmount(prev => prev.length > 1 ? prev.slice(0, -1) : "0");
        } else {
            setAmount(prev => prev === "0" ? key : prev + key);
        }
    };

    const handleSave = async () => {
        if (amount === "0" || !selectedCategoryId || !user) return;

        setLoading(true);
        const { error } = await supabase.from("transactions").insert({
            user_id: user.id,
            amount: parseInt(amount),
            category_id: selectedCategoryId,
            payment_method: paymentMethod,
            date: new Date().toISOString()
        });

        if (!error) {
            setSaveSuccess(true);
            setAmount("0");
            fetchData(user.id);
            // バイブレーション (ブラウザが対応していれば)
            if (typeof navigator !== "undefined" && navigator.vibrate) {
                navigator.vibrate(50);
            }
            setTimeout(() => setSaveSuccess(false), 2000);
        }
        setLoading(false);
    };

    const handleDelete = async (id: string) => {
        const { error } = await supabase.from("transactions").delete().eq("id", id);
        if (!error && user) {
            fetchData(user.id);
        }
    };

    const progress = Math.min((totalSpending / budget) * 100, 100);
    const getProgressBarColor = () => {
        if (progress >= 100) return "bg-red-500";
        if (progress >= 80) return "bg-yellow-500";
        return "bg-[#bf0000]";
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 pb-20 font-sans select-none">
            {/* サマリーエリア */}
            <div className="p-4 pt-8 bg-white dark:bg-gray-900 shadow-sm border-b border-gray-200 dark:border-gray-800">
                <div className="flex justify-between items-end mb-2">
                    <div>
                        <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">今月の支出合計</p>
                        <p className="text-3xl font-extrabold text-[#bf0000] dark:text-[#ff4d4d]">
                            ¥{totalSpending.toLocaleString()}
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">予算 ¥{budget.toLocaleString()}</p>
                    </div>
                </div>
                <div className="w-full h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div
                        className={`h-full transition-all duration-500 ease-out ${getProgressBarColor()}`}
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </div>

            <div className="p-4 space-y-6">
                {/* 金額表示エリア */}
                <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800 text-center relative">
                    <p className="text-4xl font-black tracking-tight">
                        <span className="text-gray-400 font-medium mr-1">¥</span>
                        {parseInt(amount).toLocaleString()}
                    </p>
                    {saveSuccess && (
                        <div className="absolute inset-0 flex items-center justify-center bg-white/90 dark:bg-gray-900/90 rounded-3xl animate-in fade-in zoom-in duration-300">
                            <div className="flex flex-col items-center">
                                <CheckCircle2 className="w-12 h-12 text-green-500 mb-2" />
                                <p className="font-bold text-green-500">保存されました</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* テンキー UI */}
                <div className="grid grid-cols-3 gap-3">
                    {["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "back"].map((key) => (
                        <button
                            key={key}
                            onClick={() => handleKeyPress(key)}
                            className={`h-16 rounded-2xl text-xl font-bold transition-all active:scale-95 flex items-center justify-center ${key === "C"
                                    ? "bg-gray-100 dark:bg-gray-800 text-gray-500"
                                    : key === "back"
                                        ? "bg-gray-100 dark:bg-gray-800 text-gray-500"
                                        : "bg-white dark:bg-gray-900 shadow-sm border border-gray-100 dark:border-gray-800"
                                }`}
                        >
                            {key === "back" ? <X className="w-6 h-6" /> : key}
                        </button>
                    ))}
                </div>

                {/* カテゴリ選択 */}
                <div>
                    <p className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-3 ml-1">カテゴリ</p>
                    <div className="grid grid-cols-5 gap-2">
                        {categories.map((cat) => {
                            const IconComp = ICON_MAP[cat.icon] || MoreHorizontal;
                            return (
                                <button
                                    key={cat.id}
                                    onClick={() => setSelectedCategoryId(cat.id)}
                                    className={`flex flex-col items-center justify-center p-2 rounded-2xl transition-all active:scale-95 border-2 ${selectedCategoryId === cat.id
                                            ? "bg-[#bf0000]/10 border-[#bf0000] text-[#bf0000]"
                                            : "bg-white dark:bg-gray-900 border-transparent text-gray-500 dark:text-gray-400"
                                        }`}
                                >
                                    <IconComp className="w-6 h-6 mb-1" />
                                    <span className="text-[10px] font-bold">{cat.name}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* 支払方法トグル */}
                <div className="flex items-center justify-between bg-white dark:bg-gray-900 p-2 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
                    <button
                        onClick={() => setPaymentMethod("楽天Pay")}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all ${paymentMethod === "楽天Pay"
                                ? "bg-[#bf0000] text-white shadow-md"
                                : "text-gray-500 dark:text-gray-400"
                            }`}
                    >
                        <Wallet className="w-4 h-4" />
                        楽天Pay
                    </button>
                    <button
                        onClick={() => setPaymentMethod("楽天カード")}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all ${paymentMethod === "楽天カード"
                                ? "bg-[#bf0000] text-white shadow-md"
                                : "text-gray-500 dark:text-gray-400"
                            }`}
                    >
                        <CreditCard className="w-4 h-4" />
                        楽天カード
                    </button>
                </div>

                {/* 保存ボタン */}
                <button
                    onClick={handleSave}
                    disabled={loading || amount === "0"}
                    className="w-full py-5 bg-[#bf0000] hover:bg-[#a30000] disabled:bg-gray-300 dark:disabled:bg-gray-800 text-white rounded-3xl font-black text-xl shadow-xl shadow-[#bf0000]/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                >
                    {loading ? (
                        <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                        <>
                            <Plus className="w-6 h-6" />
                            支出を保存
                        </>
                    )}
                </button>

                {/* 直近の履歴 */}
                <div className="pt-4">
                    <div className="flex items-center justify-between mb-4 ml-1">
                        <div className="flex items-center gap-2">
                            <History className="w-4 h-4 text-gray-500" />
                            <p className="text-sm font-bold text-gray-500 dark:text-gray-400">直近の履歴</p>
                        </div>
                        <button className="text-xs font-bold text-[#bf0000]">すべて見る</button>
                    </div>
                    <div className="space-y-3">
                        {recentTransactions.map((tx) => {
                            const IconComp = ICON_MAP[tx.categories.icon] || MoreHorizontal;
                            return (
                                <div
                                    key={tx.id}
                                    className="bg-white dark:bg-gray-900 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 flex items-center justify-between group"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center text-gray-500">
                                            <IconComp className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-sm">{tx.categories.name}</p>
                                            <p className="text-[10px] text-gray-500 font-medium">
                                                {tx.payment_method} • {new Date(tx.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <p className="font-black text-[#bf0000]">¥{tx.amount.toLocaleString()}</p>
                                        <button
                                            onClick={() => handleDelete(tx.id)}
                                            className="p-2 text-gray-300 hover:text-red-500 transition-colors"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                        {recentTransactions.length === 0 && (
                            <div className="text-center py-10 text-gray-400">
                                <p className="text-sm">履歴がありません</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* ボトムナビゲーション (プレースホルダー) */}
            <div className="fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-t border-gray-200 dark:border-gray-800 flex justify-around items-center p-3 z-50">
                <button className="p-2 text-[#bf0000]">
                    <Plus className="w-6 h-6" />
                </button>
                <button className="p-2 text-gray-400">
                    <History className="w-6 h-6" />
                </button>
                <button className="p-2 text-gray-400">
                    <Home className="w-6 h-6" />
                </button>
            </div>
        </div>
    );
}
