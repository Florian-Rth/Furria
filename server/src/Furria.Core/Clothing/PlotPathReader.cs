using System.Diagnostics.Contracts;
using System.Globalization;

namespace Furria.Core.Clothing;

internal sealed class PlotPathReader
{
    private const string Commands = "MmLlHhVvCcSsQqTtZz";

    private readonly string _text;
    private readonly List<MmPoint[]> _segments = [];
    private int _position;
    private MmPoint _current;
    private MmPoint _subpathStart;
    private MmPoint? _cubicControl;
    private MmPoint? _quadraticControl;

    private PlotPathReader(string text)
    {
        _text = text;
    }

    [Pure]
    public static IReadOnlyList<MmPoint[]>? SegmentsOf(string text)
    {
        var reader = new PlotPathReader(text);
        return reader.Read() ? reader._segments : null;
    }

    private bool Read()
    {
        SkipSeparators();
        if (!AtCommand('M') && !AtCommand('m'))
            return false;

        while (_position < _text.Length)
        {
            var command = _text[_position++];
            if (!Commands.Contains(command) || !ReadArgumentsOf(command))
                return false;

            SkipSeparators();
        }
        return true;
    }

    private bool ReadArgumentsOf(char command)
    {
        if (char.ToUpperInvariant(command) == 'Z')
        {
            Close();
            return true;
        }

        var repeated = command;
        var sets = 0;
        do
        {
            if (!ReadSet(repeated))
                return false;

            sets++;
            repeated = repeated switch
            {
                'M' => 'L',
                'm' => 'l',
                _ => repeated,
            };
            SkipSeparators();
        } while (_position < _text.Length && !char.IsLetter(_text[_position]));

        return sets > 0;
    }

    private bool ReadSet(char command)
    {
        var relative = char.IsLower(command);
        var origin = relative ? _current : new MmPoint(0, 0);
        switch (char.ToUpperInvariant(command))
        {
            case 'M':
                if (!TryPoint(origin, out var moved))
                    return false;
                _current = moved;
                _subpathStart = moved;
                ForgetControls();
                return true;
            case 'L':
                return TryPoint(origin, out var lineEnd) && Line(lineEnd);
            case 'H':
                return TryNumber(out var x)
                    && Line(new MmPoint((relative ? _current.X : 0) + x, _current.Y));
            case 'V':
                return TryNumber(out var y)
                    && Line(new MmPoint(_current.X, (relative ? _current.Y : 0) + y));
            case 'C':
                return TryPoint(origin, out var first)
                    && TryPoint(origin, out var second)
                    && TryPoint(origin, out var cubicEnd)
                    && Cubic(first, second, cubicEnd);
            case 'S':
                return TryPoint(origin, out var smoothSecond)
                    && TryPoint(origin, out var smoothEnd)
                    && Cubic(Reflected(_cubicControl), smoothSecond, smoothEnd);
            case 'Q':
                return TryPoint(origin, out var control)
                    && TryPoint(origin, out var quadraticEnd)
                    && Quadratic(control, quadraticEnd);
            default:
                return TryPoint(origin, out var shortEnd)
                    && Quadratic(Reflected(_quadraticControl), shortEnd);
        }
    }

    private bool Line(MmPoint end)
    {
        _segments.Add([_current, end]);
        _current = end;
        ForgetControls();
        return true;
    }

    private bool Cubic(MmPoint first, MmPoint second, MmPoint end)
    {
        _segments.Add([_current, first, second, end]);
        _current = end;
        _cubicControl = second;
        _quadraticControl = null;
        return true;
    }

    private bool Quadratic(MmPoint control, MmPoint end)
    {
        _segments.Add([_current, control, end]);
        _current = end;
        _quadraticControl = control;
        _cubicControl = null;
        return true;
    }

    private void Close()
    {
        if (_current != _subpathStart)
            _segments.Add([_current, _subpathStart]);
        _current = _subpathStart;
        ForgetControls();
    }

    private void ForgetControls()
    {
        _cubicControl = null;
        _quadraticControl = null;
    }

    [Pure]
    private MmPoint Reflected(MmPoint? control) =>
        control is { } previous ? _current + (_current - previous) : _current;

    private bool TryPoint(MmPoint origin, out MmPoint point)
    {
        point = default;
        if (!TryNumber(out var x) || !TryNumber(out var y))
            return false;

        point = new MmPoint(origin.X + x, origin.Y + y);
        return true;
    }

    private bool TryNumber(out double number)
    {
        number = 0;
        SkipSeparators();
        var start = _position;
        SkipSign();
        var digits = SkipDigits();
        if (_position < _text.Length && _text[_position] == '.')
        {
            _position++;
            digits += SkipDigits();
        }
        if (digits == 0)
        {
            _position = start;
            return false;
        }
        if (_position < _text.Length && _text[_position] is 'e' or 'E')
        {
            _position++;
            SkipSign();
            if (SkipDigits() == 0)
                return false;
        }

        return double.TryParse(
                _text.AsSpan(start, _position - start),
                NumberStyles.Float,
                CultureInfo.InvariantCulture,
                out number
            ) && double.IsFinite(number);
    }

    private void SkipSign()
    {
        if (_position < _text.Length && _text[_position] is '+' or '-')
            _position++;
    }

    private int SkipDigits()
    {
        var start = _position;
        while (_position < _text.Length && char.IsAsciiDigit(_text[_position]))
            _position++;
        return _position - start;
    }

    private void SkipSeparators()
    {
        while (
            _position < _text.Length
            && (char.IsWhiteSpace(_text[_position]) || _text[_position] == ',')
        )
            _position++;
    }

    [Pure]
    private bool AtCommand(char command) => _position < _text.Length && _text[_position] == command;
}
