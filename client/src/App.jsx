import { Suspense } from "react";
import { Routes, Route } from "react-router";
import { routes } from "./routes/routes";
import PrivateRoute from "./components/authentication/PrivateRoute";
import InfoModal from "./components/modal/info-modal/InfoModal";
import DailyWordsModal from "./components/modal/daily-words-modal/DailyWordsModal";
import DefaultLayout from "./layouts/default-layout/DefaultLayout";
import LandingPageLayout from "./layouts/landing-page-layout/LandingPageLayout";
import Loader from "./components/common/Loader";

function App() {
  return (
    <>
      <Routes>
        {routes?.map((route) => (
          <Route
            key={route.path}
            path={route.path}
            element={
              route.isPrivate ? (
                <PrivateRoute>
                  <DefaultLayout>
                    <Suspense fallback={<Loader fullPage />}>
                      <route.component />
                    </Suspense>
                  </DefaultLayout>
                </PrivateRoute>
              ) : (
                <LandingPageLayout>
                  <Suspense fallback={<Loader fullPage />}>
                    <route.component />
                  </Suspense>
                </LandingPageLayout>
              )
            }
          />
        ))}
      </Routes>
      <InfoModal />
      <DailyWordsModal />
    </>
  );
}

export default App;
