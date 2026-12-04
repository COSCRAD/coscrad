import { useAuth0 } from '@auth0/auth0-react';
import { Box } from '@mui/material';
import { useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import { userLoginSucceeded } from '../components/auth/store/auth-slice';
import { Footer } from '../components/footer/footer';
import { Header } from '../components/header/header';
import { Home } from '../components/home/home';
import { SpatialFeatureDetailFullViewPresenter } from '../components/resources/spatial-features/spatial-feature-detail.full-view.presenter';
import { SpatialFeatureIndexContainer } from '../components/resources/spatial-features/spatial-feature-index.container';
import { TermContainer } from '../components/resources/terms/term-container';
import { TermIndexPage } from '../components/resources/terms/term-index.page';
import { VocabularyListDetail } from '../components/resources/vocabulary-lists/vocabulary-list-detail.page';
import { VocabularyListsIndex } from '../components/resources/vocabulary-lists/vocabulary-list-index.page';
import { ContributorDetailPage } from '../components/shared/contributors/contributor-detail.page';
import { ContributorIndexPage } from '../components/shared/contributors/contributor-index.page';
import { BottomDrawer } from '../components/shared/drawers/bottom-drawer';
import { RightSideDrawer } from '../components/shared/drawers/right-side-drawer';
import { FeedbackSnackbar } from '../components/shared/feedback-snackbar/feedback-snackbar';
import { WebOfKnowledge } from '../components/shared/web-of-knowledge';
import { useAppDispatch } from './hooks';

export function App() {
    const { isAuthenticated, getAccessTokenSilently, user } = useAuth0();

    const dispatch = useAppDispatch();

    useEffect(() => {
        if (isAuthenticated) {
            getAccessTokenSilently().then((token) => {
                dispatch(
                    userLoginSucceeded({
                        userId: user?.sub,
                        token,
                    })
                );
            });
        }
    });

    return (
        <>
            <Box sx={{ width: '100vw', minHeight: '100vh' }}>
                <Header />

                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/terms" element={<TermIndexPage />} />
                    <Route path="/terms/:id" element={<TermContainer />} />
                    <Route path="/vocabularyLists" element={<VocabularyListsIndex />} />
                    <Route path="/vocabularyLists/:id" element={<VocabularyListDetail />} />
                    <Route path="/spatialFeatures/" element={<SpatialFeatureIndexContainer />} />
                    <Route
                        path="/spatialFeatures/:id"
                        element={<SpatialFeatureDetailFullViewPresenter />}
                    />
                    <Route path="/webOfKnowledge/" element={<WebOfKnowledge />} />
                    <Route path="/contributors/" element={<ContributorIndexPage />} />
                    <Route path="/contributors/:id" element={<ContributorDetailPage />} />
                </Routes>

                <Footer />
            </Box>
            <FeedbackSnackbar />
            <RightSideDrawer />
            <BottomDrawer />
        </>
    );
}

export default App;
