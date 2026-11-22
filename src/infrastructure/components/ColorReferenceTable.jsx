import PropTypes from 'prop-types';

function ColorReferenceTable({ items }) {
  return (
    <div className="table-responsive">
      <table className="var-table">
        <thead>
          <tr>
            <th>Cor</th>
            <th>Hex</th>
            <th>Onde aplicar</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={`${item.name}-${item.hex}`}>
              <td>
                <span
                  className="dot"
                  style={{
                    backgroundColor: item.hex,
                    border: item.hasBorder ? '1px solid #B0B0B0' : undefined,
                  }}
                />
                {item.name}
              </td>
              <td>
                <code>{item.hex}</code>
              </td>
              <td>{item.usage}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

ColorReferenceTable.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string.isRequired,
      hex: PropTypes.string.isRequired,
      usage: PropTypes.string.isRequired,
      hasBorder: PropTypes.bool,
    })
  ).isRequired,
};

ColorReferenceTable.defaultProps = {};

export default ColorReferenceTable;
