import React, { useEffect } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';

const AuthListener = () => {
    const navigation = useNavigation();
    const { isAuthenticated, hasCompletedOnboarding } = useSelector(state => state.auth);

    useEffect(() => {
        if (!isAuthenticated) {
            navigation.reset({
                index: 0,
                routes: [{ 
                  name: hasCompletedOnboarding ? 'Auth' : 'Onboarding' 
                }],
            });
        } else {
            navigation.reset({
                index: 0,
                routes: [{ name: 'HomeDrawer' }],
            });
        }
    }, [isAuthenticated, hasCompletedOnboarding]);

    return null;
};

export default AuthListener;