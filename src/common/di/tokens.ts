export const TOKENS = {
  // Services
  UserService: Symbol("UserService"),
  PostService: Symbol("PostService"),
  AuthService: Symbol("AuthService"),
  FollowService: Symbol("FollowService"),
  CommentService: Symbol("CommentService"),
  NotificationService: Symbol("NotificationService"),


  // Controllers
  UserController: Symbol("UserController"),
  PostController: Symbol("PostController"),
  AuthController: Symbol("AuthController"),
  CommentController: Symbol("CommentController"),
  FollowController: Symbol("FollowController"),
  NotificationController: Symbol("NotificationController"),

  // Repositories
  UserRepository: Symbol("UserRepository"),
  PostRepository: Symbol("PostRepository"),
  CommentRepository: Symbol("CommentRepository"),
  FollowRepository: Symbol("FollowRepository"),
  NotificationRepository: Symbol("NotificationRepository"),

  // Providers
  CloudProvider: Symbol("CloudProvider"),
  CacheProvider: Symbol("CacheProvider"),
  MailjetProvider: Symbol("MailjetProvider"),
  FirebaseProvider: Symbol("FirebaseProvider"),
};