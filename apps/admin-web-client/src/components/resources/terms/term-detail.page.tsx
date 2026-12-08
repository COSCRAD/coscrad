import { useAuth0 } from '@auth0/auth0-react';
import {
    IMultilingualText,
    IMultilingualTextItem,
    LanguageCode,
    MultilingualTextItemRole,
    ResourceCompositeIdentifier,
    ResourceType,
} from '@coscrad/api-interfaces';
import { isNullOrUndefined } from '@coscrad/validation-constraints';
import HubIcon from '@mui/icons-material/Hub';
import InfoIcon from '@mui/icons-material/Info';
import { Box, Grid, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { CreateConnectionIcon } from '../../button-icons/create-connection-icon-svg';
import { ContributionsPresenter } from '../../shared/contributions-presenter';
import {
    setDrawerTitle,
    toggleDrawerExpansion,
    toggleOpenDrawerLocation,
} from '../../shared/drawers/store';
import { getSpeakersStatementForTerm } from '../../shared/getSpeakersStatementForTerm';
import { PresentFormWithOptionalGeneratedId } from '../../shared/present-form-with-optional-generated-id';
import {
    selectIsCreateConnectionOpen,
    selectIsResourceConnectionsOpen,
    selectIsSelfNotesOpen,
    selectUserSelectedFromMemberId,
    setCompositeIdForConnections,
    setFromResource,
    setToResource,
} from '../../shared/store/connection.slice';
import { AttributeTermToSpeaker } from './add-speaker-to-term-form';
import { useFetchTermByIdQuery } from './store';
import { findOriginalMultilingualTextItem } from './term-list.container';
import { TranslateTermForm } from './translate-term-form';

export const getTermTranslations = (name: IMultilingualText): IMultilingualTextItem[] => {
    const translations = name.items.filter(
        (item) => item.role !== MultilingualTextItemRole.original
    );

    return translations;
};

export const getTranslationsForLanguageSelection = (name: IMultilingualText): LanguageCode[] => {
    const languageCodesInUse = name.items.map((item) => item.languageCode);

    return languageCodesInUse;
};

export const getOriginalTextItem = (name: IMultilingualText): IMultilingualTextItem => {
    return name.items.find(({ role }) => role === MultilingualTextItemRole.original);
};

export interface ResourceDetailProps {
    id: string;
}

export const TermDetailFullView = ({ id }: ResourceDetailProps): JSX.Element => {
    // console.log(`${TermDetail.name} rendered.`);

    const dispatch = useDispatch();

    const isCreateConnectionOpen: boolean = useSelector(selectIsCreateConnectionOpen);

    const isResourceConnectionsOpen: boolean = useSelector(selectIsResourceConnectionsOpen);

    const isResourceSelfNotesOpen: boolean = useSelector(selectIsSelfNotesOpen);

    const selectedFromMemberId: string = useSelector(selectUserSelectedFromMemberId);

    const { isAuthenticated } = useAuth0();

    const { name, isPublished, contributions, vocabularyLists, isLoading, isError } =
        useFetchTermByIdQuery(id, {
            selectFromResult: (result) => ({
                name: result.data?.name,
                vocabularyLists: result.data?.vocabularyLists,
                contributions: result.data?.contributions,
                isPublished: result.data?.isPublished,
                isLoading: result.isLoading,
                isError: result.isError,
            }),
        });

    if (isLoading || !name) {
        return <div>Loading...</div>;
    }

    if (isError) return <div>Error retrieving name.</div>;

    const originalTermItem = findOriginalMultilingualTextItem(name);

    const translations = getTermTranslations(name);

    const languageCodesInUse = getTranslationsForLanguageSelection(name);

    const speakersStatementForTerm = getSpeakersStatementForTerm(contributions);

    // console.log({ speakersStatementForTerm });

    const resourceConnectionCompositeIdentifier: ResourceCompositeIdentifier = {
        id,
        type: ResourceType.term,
    };

    const handleCreateConnectionButtonClick = () => {
        if (isResourceConnectionsOpen || isResourceSelfNotesOpen) {
            console.log('A drawer is open');

            return;
        }

        if (!isCreateConnectionOpen && !isResourceConnectionsOpen) {
            console.log('handleCreateConnectionButtonClick - isCreateConnectionOpen is false');

            dispatch(toggleOpenDrawerLocation('bottom'));

            dispatch(toggleDrawerExpansion('expandedMid'));

            dispatch(setDrawerTitle('Create Connection'));

            dispatch(setFromResource(resourceConnectionCompositeIdentifier));
        } else if (!isNullOrUndefined(selectedFromMemberId) && id !== selectedFromMemberId) {
            dispatch(toggleDrawerExpansion('expandedLarge'));

            dispatch(setToResource(resourceConnectionCompositeIdentifier));
        }
    };

    const handleListConnectionsButtonClick = () => {
        if (isCreateConnectionOpen || isResourceConnectionsOpen || isResourceSelfNotesOpen) {
            console.log('A drawer is open');

            return;
        }

        dispatch(toggleOpenDrawerLocation('right'));

        dispatch(setCompositeIdForConnections(resourceConnectionCompositeIdentifier));

        dispatch(setDrawerTitle(`Connections for ${ResourceType.term}/${id}`));
    };

    return (
        <>
            <Typography variant="h3">Term</Typography>
            <Box sx={{ display: 'inline-flex', alignItems: 'center' }}>
                <Typography variant="h3" sx={{ mr: 1, color: '#017e73ff' }} aria-label={id}>
                    {originalTermItem.text} ({originalTermItem.languageCode},{' '}
                    {originalTermItem.role})
                </Typography>
                <IconButton>
                    <Tooltip title={`ID: ${id}`}>
                        <InfoIcon />
                    </Tooltip>
                </IconButton>
                {contributions.length > 0 ? (
                    <ContributionsPresenter contributions={contributions} />
                ) : null}
            </Box>
            {isAuthenticated ? (
                <PresentFormWithOptionalGeneratedId
                    form={AttributeTermToSpeaker}
                    context={{
                        resourceId: id,
                        buttonLabel: 'ADD SPEAKER(S) FOR TERM',
                    }}
                />
            ) : null}
            {!isNullOrUndefined(speakersStatementForTerm) ? (
                <Box sx={{ mb: 1.5 }}>
                    <Typography variant="h6">{speakersStatementForTerm}</Typography>
                </Box>
            ) : null}
            {translations.length > 0 ? (
                <Box sx={{ mt: '5px' }}>
                    <Typography variant="h5">Translations:</Typography>
                    <Stack sx={{ ml: 1, mb: 1 }}>
                        {name.items
                            .filter((item) => item.role !== MultilingualTextItemRole.original)
                            .map((item) => (
                                <Typography
                                    key={`${item.role}-${item.languageCode}`}
                                    variant="body1"
                                >
                                    {item.text} ({item.languageCode}, {item.role})
                                </Typography>
                            ))}
                    </Stack>
                    {vocabularyLists.length > 0 ? (
                        <>
                            <Typography variant="h5">
                                Vocabulary Lists that include this Term:
                            </Typography>
                            <Stack sx={{ ml: '7px' }}>
                                {vocabularyLists.map((vocabularyList) => {
                                    const { id, name } = vocabularyList;

                                    const href = `/vocabularyLists/${id}`;

                                    const originalVocabularyListItem = getOriginalTextItem(name);

                                    return (
                                        <Box key={id}>
                                            <Link
                                                to={href}
                                                style={{ textDecoration: 'none', color: '#000' }}
                                            >
                                                {originalVocabularyListItem.text}
                                            </Link>
                                        </Box>
                                    );
                                })}
                            </Stack>
                        </>
                    ) : null}
                </Box>
            ) : null}
            {isAuthenticated ? (
                <PresentFormWithOptionalGeneratedId
                    form={TranslateTermForm}
                    context={{
                        resourceId: id,
                        resourceType: ResourceType.term,
                        languageCodesInUse: languageCodesInUse,
                        buttonLabel: 'TRANSLATE TERM',
                    }}
                />
            ) : null}
            <Grid item xs={12} container sx={{ justifyContent: 'flex-end' }}>
                {isAuthenticated ? (
                    <Box sx={{ pl: 8 }}>
                        <Tooltip title="Create Connection">
                            <IconButton
                                onClick={() => handleCreateConnectionButtonClick()}
                                aria-label="Create Connection"
                                sx={{ ml: 0.5 }}
                            >
                                <CreateConnectionIcon sx={{ fontSize: 20 }} />
                            </IconButton>
                        </Tooltip>
                    </Box>
                ) : null}
                <Box sx={{ pl: 1 }}>
                    <Tooltip title="View Connections">
                        <IconButton
                            aria-label="view resource connections"
                            sx={{ ml: 0.5 }}
                            onClick={() => handleListConnectionsButtonClick()}
                        >
                            <HubIcon sx={{ fontSize: '20px' }} />
                        </IconButton>
                    </Tooltip>
                </Box>
            </Grid>
        </>
    );
};
