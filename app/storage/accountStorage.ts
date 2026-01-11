import AsyncStorage from "@react-native-async-storage/async-storage";

export type AccountType =
  | "CARD"
  | "CASH"
  | "SAVINGS"
  | "WALLET"
  | "INVESTMENT";

export type Account = {
  id: string;
  name: string;
  type: AccountType;
  balance: number;
};

const KEY = "accounts";

/* 🔥 DEFAULT ACCOUNTS */
const DEFAULT_ACCOUNTS: Account[] = [
  {
    id: "cash",
    name: "Cash",
    type: "CASH",
    balance: 0,
  },
  {
    id: "bank",
    name: "Savings",
    type: "SAVINGS",
    balance: 0,
  },
  {
    id: "card",
    name: "Card",
    type: "CARD",
    balance: 0,
  },
  {
    id: "wallet",
    name: "Wallet",
    type: "WALLET",
    balance: 0,
  },
];

/* 🔑 INIT ON FIRST RUN */
export const initAccountsIfNeeded = async () => {
  const existing = await AsyncStorage.getItem(KEY);

  if (!existing) {
    await AsyncStorage.setItem(
      KEY,
      JSON.stringify(DEFAULT_ACCOUNTS)
    );
  }
};

/* GET ALL */
export const getAccounts = async (): Promise<Account[]> => {
  await initAccountsIfNeeded();
  const data = await AsyncStorage.getItem(KEY);
  return data ? JSON.parse(data) : [];
};

/* ADD */
export const addAccount = async (account: Account) => {
  const accounts = await getAccounts();
  accounts.push(account);
  await AsyncStorage.setItem(KEY, JSON.stringify(accounts));
};

/* UPDATE */
export const updateAccount = async (updated: Account) => {
  const accounts = await getAccounts();
  const newData = accounts.map((acc) =>
    acc.id === updated.id ? updated : acc
  );
  await AsyncStorage.setItem(KEY, JSON.stringify(newData));
};

/* DELETE */
export const deleteAccount = async (id: string) => {
  const accounts = await getAccounts();
  const newData = accounts.filter((acc) => acc.id !== id);
  await AsyncStorage.setItem(KEY, JSON.stringify(newData));
};
