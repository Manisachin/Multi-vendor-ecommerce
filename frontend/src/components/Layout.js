import React from 'react';
import { Container } from 'react-bootstrap';
import Navigation from './Navigation';
import Footer from './Footer';

const Layout = ({ children }) => {
    return (
        <>
            <Navigation />
            <main className="py-4">
                <Container>
                    {children}
                </Container>
            </main>
            <Footer />
        </>
    );
};

export default Layout;