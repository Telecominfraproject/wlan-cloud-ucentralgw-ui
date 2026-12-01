import React from 'react';
import { Alert, Button, Divider, Flex, Text, useColorModeValue } from '@chakra-ui/react';
import { useTranslation } from 'react-i18next';
import { axiosSec, secUrl } from 'constants/axiosInstances';
import { useAuth } from 'contexts/AuthProvider';
import { useOnce } from 'hooks/useOnce';

// OIDC (e.g. SURFconext) login through OWSEC. Enable with the runtime env vars
//   REACT_APP_OIDC_ENABLED=true
//   REACT_APP_OIDC_LABEL="Login with SURFconext"   (optional)
// OWSEC redirects back to this page with ?oidc_code=<one-time code> or ?oidc_error=<reason>.

const env = () => window?._env_ ?? {};
const viteEnv = import.meta.env;

export const isOidcEnabled = () =>
  (env().REACT_APP_OIDC_ENABLED ?? viteEnv.VITE_OIDC_ENABLED ?? '').toString().toLowerCase() === 'true';

const oidcLabel = () => env().REACT_APP_OIDC_LABEL || viteEnv.VITE_OIDC_LABEL || 'Login with SURFconext';

const returnTo = () => `${window.location.origin}${window.location.pathname}`;

const clearQuery = () => window.history.replaceState(null, '', `${window.location.pathname}${window.location.hash}`);

const ERROR_MESSAGES: Record<string, string> = {
  '15': 'Your account has been suspended.',
  '1503': 'Your institution did not release an e-mail address.',
  '1504': 'Your account is not entitled to use this application.',
  '1505': 'Your organization is not allowed to log in.',
  '1506': 'The login took too long, please try again.',
  '1509': 'This account is already linked to another identity.',
  invalid_state: 'The login session expired, please try again.',
  idp_access_denied: 'The login was cancelled.',
};

export const useOidcCallback = () => {
  const { setToken } = useAuth();
  const [error, setError] = React.useState<string | undefined>();
  const [isRedeeming, setIsRedeeming] = React.useState(false);

  // The one-time code may only be redeemed once; useOnce keeps StrictMode from doing it twice.
  useOnce(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('oidc_code');
    const oidcError = params.get('oidc_error');

    if (oidcError) {
      clearQuery();
      setError(ERROR_MESSAGES[oidcError] ?? `Login failed (${oidcError}).`);
      return;
    }
    if (!code) return;

    clearQuery();
    setIsRedeeming(true);
    axiosSec
      .post('oauth2?grant_type=oidc_code', { code })
      .then((response) => {
        // Session only (cleared when the browser closes), like a password login without
        // "remember me". Logging in again is a quick SSO round trip to the IdP.
        sessionStorage.setItem('access_token', response.data.access_token);
        // The login page unmounts once the token is set, so no further state updates here.
        setToken(response.data.access_token);
      })
      .catch((e) => {
        const errorCode = e?.response?.data?.ErrorCode;
        setError(ERROR_MESSAGES[String(errorCode)] ?? 'Login failed, please try again.');
        setIsRedeeming(false);
      });
  });

  return { error, isRedeeming };
};

export const OidcLoginButton = ({ error, isRedeeming }: { error?: string; isRedeeming?: boolean }) => {
  const { t } = useTranslation();
  const textColor = useColorModeValue('gray.400', 'white');

  if (!isOidcEnabled()) return null;

  const onClick = () => {
    window.location.href = `${secUrl}/oidc/login?returnTo=${encodeURIComponent(returnTo())}`;
  };

  return (
    <>
      <Flex align="center" my="24px">
        <Divider />
        <Text px="12px" color={textColor} fontSize="sm" whiteSpace="nowrap">
          {t('common.or', 'or')}
        </Text>
        <Divider />
      </Flex>
      <Button w="100%" h="45" colorScheme="blue" variant="outline" onClick={onClick} isLoading={isRedeeming}>
        {oidcLabel()}
      </Button>
      {error ? (
        <Alert mt="16px" status="error">
          {error}
        </Alert>
      ) : null}
    </>
  );
};
