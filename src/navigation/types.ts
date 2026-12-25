export type AuthStackParamList = {
  Splash: undefined;
  Login: undefined;
  Register: undefined;
};

export type AppStackParamList = {
  Main: undefined;
  Home: undefined;
  Plan: undefined;
  AddEditTask: { taskId?: string; dueDate?: string } | undefined;
  Rewards: undefined;
  AddEditReward: { rewardId?: string } | undefined;
  Statistics: undefined;
  Settings: undefined;
  Garden: undefined;
  Account: undefined;
};

export type TabParamList = {
  Home: undefined;
  Plan: undefined;
  Rewards: undefined;
  Account: undefined;
};

export type RootStackParamList = AuthStackParamList & AppStackParamList;
