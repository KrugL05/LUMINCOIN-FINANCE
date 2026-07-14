const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin');

module.exports = (env, argv) => {
    const isProduction = argv.mode === 'production';

    return {
        entry: './src/app.ts',
        output: {
            path: path.resolve(__dirname, 'dist'),
            filename: '[name].[contenthash].js',
            publicPath: '/',
            clean: true,
        },
        resolve: {
            extensions: ['.ts', '.js', '.json'],
            extensionAlias: {
                '.js': ['.ts', '.js'],
            },
        },
        devServer: {
            static: false,
            historyApiFallback: true,
            port: 8080,
            open: true,
            hot: true,
        },
        plugins: [
            new HtmlWebpackPlugin({
                template: './src/index.html',
            }),
            new CopyWebpackPlugin({
                patterns: [
                    { from: 'src/templates', to: 'templates' },
                    { from: 'src/images', to: 'images' },
                ],
            }),
            ...(isProduction ? [new MiniCssExtractPlugin({ filename: '[name].[contenthash].css' })] : []),
        ],
        module: {
            rules: [
                {
                    test: /\.ts$/,
                    use: 'ts-loader',
                    exclude: /node_modules/,
                },
                {
                    test: /\.css$/,
                    use: [
                        isProduction ? MiniCssExtractPlugin.loader : 'style-loader',
                        'css-loader',
                    ],
                },
                {
                    test: /\.(woff2?|ttf|eot|svg)$/,
                    type: 'asset/resource',
                },
            ],
        },
        optimization: {
            splitChunks: {
                chunks: 'all',
            },
            minimizer: ['...', new CssMinimizerPlugin()],
        },
        performance: {
            hints: false,
        },
    };
};
