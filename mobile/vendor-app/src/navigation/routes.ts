/** Route names — use these constants instead of string literals. */
export const Routes = {
  // Sign-in & onboarding (designs 01–07)
  Splash: 'Splash',
  Login: 'Login',
  VerifyOtp: 'VerifyOtp',
  Onboarding: 'Onboarding',
  KycDocuments: 'KycDocuments',
  PricesBank: 'PricesBank',
  Approved: 'Approved',
  // Tabs
  MainTabs: 'MainTabs',
  Home: 'Home',
  Work: 'Work',
  Orders: 'Orders',
  Money: 'Money',
  Store: 'Store',
  // Order lifecycle (designs 09–16)
  IncomingOrder: 'IncomingOrder',
  OrderDetails: 'OrderDetails',
  VerifyVisitCode: 'VerifyVisitCode',
  CollectFabric: 'CollectFabric',
  UpdateStage: 'UpdateStage',
  DeliveryHandover: 'DeliveryHandover',
  OrderDelivered: 'OrderDelivered',
  // Store & profile
  ShopGallery: 'ShopGallery',
  Reviews: 'Reviews',
  // Ready-made dresses the partner sells ("Shop Now" in the customer app)
  MyProducts: 'MyProducts',
  ProductForm: 'ProductForm',
  ProductOrder: 'ProductOrder',
} as const;
