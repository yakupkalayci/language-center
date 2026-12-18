import { lazy } from "react";

const HomePage = lazy(() => import("../pages/home/HomePage"));
const DashboardPage = lazy(() => import("../pages/dashboard/DashboardPage"));
const AuthPage = lazy(() => import("../pages/auth/AuthPage"));
const WordListPage = lazy(() => import("../pages/word-list/WordList"));
const WordListDay = lazy(() => import("../pages/word-list-day/WordListDay"));
const WordListWeek = lazy(() => import("../pages/word-list-week/WordListWeek"));
const WordListMonth = lazy(() => import("../pages/word-list-month/WordListMonth"));
const ProfilePage = lazy(() => import("../pages/profile/ProfilePage"));
const MediaList = lazy(() => import("../pages/media/MediaList"));
const MediaDetail = lazy(() => import("../pages/media/MediaDetail"));
const SettingsPage = lazy(() => import("../pages/settings/SettingsPage"));
const LearnedWordsPage = lazy(() => import("../pages/learned-words/LearnedWords"));
const WordGamesPage = lazy(() => import("../pages/word-games/WordGamesPage"));
const LeaderboardPage = lazy(() => import("../pages/leaderboard/LeaderboardPage"));
const WordPacksPage = lazy(() => import("../pages/word-packs/WordPacksPage"));
const AddPackPage = lazy(() => import("../pages/add-pack/AddPackPage"));

export const routes = [
  {
    title: "Anasayfa",
    exact: true,
    path: "/",
    component: HomePage,
    isPrivate: false,
    defaultLayout: false,
  },
  {
    title: "Giriş Yap",
    exact: true,
    path: "/uyelik-islemleri",
    component: AuthPage,
    isPrivate: false,
    defaultLayout: false,
  },
  {
    title: "Panel",
    exact: true,
    path: "/panel",
    component: DashboardPage,
    isPrivate: true,
    defaultLayout: true,
  },
  {
    title: "Günün Kelimeleri",
    exact: true,
    path: "/gunun-kelimeleri",
    component: WordListDay,
    isPrivate: true,
    defaultLayout: true,
  },
  {
    title: "Haftanın Kelimeleri",
    exact: true,
    path: "/haftanin-kelimeleri",
    component: WordListWeek,
    isPrivate: true,
    defaultLayout: true,
  },
  {
    title: "Ayın Kelimeleri",
    exact: true,
    path: "/ayin-kelimeleri",
    component: WordListMonth,
    isPrivate: true,
    defaultLayout: true,
  },
  {
    title: "Kelime Listesi",
    exact: true,
    path: "/kelime-listesi",
    component: WordListPage,
    isPrivate: true,
    defaultLayout: true,
  },
  {
    title: "Film / Dizi",
    exact: true,
    path: "/film-dizi-video-kelimeleri",
    component: MediaList,
    isPrivate: true,
    defaultLayout: true,
  },
  {
    title: "Film / Dizi Detay",
    exact: false,
    path: "/media/:id",
    component: MediaDetail,
    isPrivate: true,
    defaultLayout: true,
  },
  {
    title: "Ayarlar",
    exact: true,
    path: "/ayarlar",
    component: SettingsPage,
    isPrivate: true,
    defaultLayout: true,
  },
  {
    title: "Profilim",
    exact: true,
    path: "/profilim",
    component: ProfilePage,
    isPrivate: true,
    defaultLayout: true,
  },
  {
    title: "Öğrendiğim Kelimeler",
    exact: true,
    path: "/ogrenilen-kelimeler",
    component: LearnedWordsPage,
    isPrivate: true,
    defaultLayout: true,
  },
  {
    title: "Kelime Oyunları",
    exact: true,
    path: "/kelime-oyunlari",
    component: WordGamesPage,
    isPrivate: true,
    defaultLayout: true,
  },
  {
    title: "Sıralama",
    exact: true,
    path: "/siralama",
    component: LeaderboardPage,
    isPrivate: true,
    defaultLayout: true,
  },
  {
    title: "Kelime Paketleri",
    exact: true,
    path: "/kelime-paketleri",
    component: WordPacksPage,
    isPrivate: true,
    defaultLayout: true,
  },
  // Herkese açık paket sayfalarından gelen "Listene ekle"; girişi kendisi yönetir.
  {
    title: "Paket ekle",
    path: "/paket-ekle",
    component: AddPackPage,
    isPrivate: false,
    defaultLayout: false,
  },
  {
    title: "Paket ekle",
    path: "/paket-ekle/:packId",
    component: AddPackPage,
    isPrivate: false,
    defaultLayout: false,
  },
];
