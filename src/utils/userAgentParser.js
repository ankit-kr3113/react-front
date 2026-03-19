/**
 * Simple User Agent Parser
 * Adapted from useragent-parser-js
 */

const VERSIONS = {
    Firefox: /firefox\/([\d\w\.\-]+)/i,
    IE: /msie\s([\d\.]+[\d])|trident\/\d+\.\d+;.*[rv:]+(\d+\.\d)/i,
    Chrome: /chrome\/([\d\w\.\-]+)/i,
    Chromium: /(?:chromium|crios)\/([\d\w\.\-]+)/i,
    Safari: /version\/([\d\w\.\-]+)/i,
    Opera: /version\/([\d\w\.\-]+)/i,
};

const BROWSERS = {
    Chromium: /chromium|crios/i,
    Chrome: /chrome/i,
    Safari: /safari/i,
    IE: /msie|trident/i,
    Opera: /opera/i,
    Firefox: /firefox/i,
};

const OS = {
    Windows10: /windows nt 10\.0/i,
    Windows81: /windows nt 6\.3/i,
    Windows8: /windows nt 6\.2/i,
    Windows7: /windows nt 6\.1/i,
    OSX: /os x (\d+)[._](\d+)/i,
    iOS: /CFNetwork\/(\d+)\.(\d+)\.(\d+)/i,
    Linux: /linux/i,
    iPad: /\(iPad.*os (\d+)[._](\d+)/i,
    iPhone: /\(iPhone.*os (\d+)[._](\d+)/i,
};

const PLATFORMS = {
    Windows: /windows nt/i,
    Mac: /macintosh/i,
    Linux: /linux/i,
    iPad: /ipad/i,
    iPhone: /iphone/i,
    Android: /android/i,
};

export function parseUserAgent(uaString) {
    if (!uaString) return { browser: 'Unknown', platform: 'Unknown', os: 'Unknown', isMobile: false, isTablet: false, isDesktop: true };

    let browser = 'Unknown';
    if (BROWSERS.Firefox.test(uaString)) browser = 'Firefox';
    else if (BROWSERS.IE.test(uaString)) browser = 'IE';
    else if (BROWSERS.Opera.test(uaString)) browser = 'Opera';
    else if (BROWSERS.Chromium.test(uaString)) browser = 'Chromium';
    else if (BROWSERS.Chrome.test(uaString)) browser = 'Chrome';
    else if (BROWSERS.Safari.test(uaString)) browser = 'Safari';

    let os = 'Unknown';
    if (OS.Windows10.test(uaString)) os = 'Windows 10';
    else if (OS.Windows81.test(uaString)) os = 'Windows 8.1';
    else if (OS.Windows7.test(uaString)) os = 'Windows 7';
    else if (OS.OSX.test(uaString)) os = 'macOS';
    else if (OS.iOS.test(uaString)) os = 'iOS';
    else if (OS.Linux.test(uaString)) os = 'Linux';
    else if (OS.iPad.test(uaString)) os = 'iOS (iPad)';
    else if (OS.iPhone.test(uaString)) os = 'iOS (iPhone)';

    let platform = 'Unknown';
    if (PLATFORMS.Windows.test(uaString)) platform = 'Windows';
    else if (PLATFORMS.Mac.test(uaString)) platform = 'Mac';
    else if (PLATFORMS.Linux.test(uaString)) platform = 'Linux';
    else if (PLATFORMS.iPad.test(uaString)) platform = 'iPad';
    else if (PLATFORMS.iPhone.test(uaString)) platform = 'iPhone';
    else if (PLATFORMS.Android.test(uaString)) platform = 'Android';

    const isMobile = /mobile/i.test(uaString);
    const isTablet = /tablet|ipad/i.test(uaString);
    const isDesktop = !isMobile && !isTablet;

    return { browser, os, platform, isMobile, isTablet, isDesktop };
}
